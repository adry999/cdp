<script setup lang="ts">
import { SERVICE_TAG_IDS, type ServiceTagId } from '#layers/core/shared/types/service-tag'
import { serviceTagForParam, stageForServiceTag } from '#layers/core/shared/utils/serviceStage'
import { visibleServices } from '#layers/core/shared/utils/visibleServices'
import { useSiteSettings } from '#layers/content'
import { hasContactDetails } from '#layers/leads/domain/contactDraft'
import { LEAD_BUDGET_KEYS, type ContactFieldErrors } from '#layers/leads/domain/lead'
import { useContactDraft } from '#layers/leads/state/useContactDraft'
import { useLeadSubmission } from '#layers/leads/state/useLeadSubmission'

// `modal`: the dialog's compact layout (no "how did you hear" field, name and email side by side).
// Both variants share one taxonomy, the service chips; `service` (modal) or the `?serviciu=` /
// `?service=` link parameter (page) pre-selects one. The submission carries that service and its
// qualifier stage.
const props = withDefaults(defineProps<{ variant?: 'page' | 'modal'; service?: ServiceTagId }>(), {
  variant: 'page',
  service: undefined,
})
const isModal = computed(() => props.variant === 'modal')
const emit = defineEmits<{ sent: [] }>()

const { t, locale } = useI18n()
const { grantsEnabled } = useRuntimeConfig().public
const serviceOptions = visibleServices(SERVICE_TAG_IDS, grantsEnabled)
const route = useRoute()
const localePath = useLocalePath()
const settings = useSiteSettings()
const { status, fieldErrors, error, submit, revalidate } = useLeadSubmission()
const turnstileToken = ref('')
const turnstile = useTemplateRef<{ reset(): void }>('turnstile')

// The typed fields live in the module's draft state, so closing the dialog (which unmounts this
// form) or leaving the page keeps them; reactive() unwraps the refs and writes go to the draft.
// It is cleared only after a successful send.
const { draft, clear: clearDraft } = useContactDraft(props.variant)
const form = reactive({
  ...toRefs(draft.value),
  // Blog CTAs link to /contact?serviciu=<slug> (RO) or ?service=<slug> (EN); unknown values are ignored.
  service: props.service ?? serviceTagForParam(route.query.serviciu ?? route.query.service),
  website: '', // honeypot
})

const ERROR_MESSAGE_KEYS = {
  required: 'home.contact.form.errorRequired',
  invalid_email: 'home.contact.form.errorEmail',
  invalid_stage: 'home.contact.form.error',
  invalid_service: 'home.contact.form.error',
} as const

function fieldError(field: keyof ContactFieldErrors): string | undefined {
  const code = fieldErrors.value[field]
  return code ? t(ERROR_MESSAGE_KEYS[code]) : undefined
}

// Only fills an empty choice: a service the visitor already picked is never overwritten.
watch(
  () => route.query.serviciu ?? route.query.service,
  (value) => {
    form.service ??= serviceTagForParam(value)
  },
)

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const

function captureUtm(): Record<string, string> | undefined {
  const entries = UTM_KEYS.filter((key) => typeof route.query[key] === 'string').map((key) => [
    key,
    route.query[key] as string,
  ])
  return entries.length ? Object.fromEntries(entries) : undefined
}

// Single-select, optional: picking the active chip again (or "Nu știu") clears it.
function toggleService(service: ServiceTagId | undefined) {
  form.service = form.service === service ? undefined : service
}

const FIELD_ORDER = ['name', 'email', 'message'] as const

function currentSubmission() {
  const { service, ...fields } = form
  return { ...fields, service, stage: service ? stageForServiceTag(service) : undefined, lang: locale.value, page: route.fullPath, utm: captureUtm() }
}

// After the first rejected submit, an error clears (or changes) as soon as the field is fixed.
watch(() => [form.name, form.email, form.message], () => revalidate(currentSubmission()))

// A failed send names the address to write to instead; a rate limit gets its own message.
const failureMessage = computed(() =>
  error.value?.code === 'rate_limited' ? t('home.contact.form.errorRateLimited') : t('home.contact.form.error'),
)

async function handleSubmit() {
  if (await submit(currentSubmission(), turnstileToken.value)) {
    clearDraft()
    emit('sent')
    return
  }
  // A rejected submit leaves focus on the button; moving it to the first invalid field puts
  // the error in front of a screen-reader user (their message is linked by aria-describedby).
  const invalid = FIELD_ORDER.find((field) => fieldErrors.value[field])
  if (invalid) {
    await nextTick()
    document.getElementById(`lead-${invalid}`)?.focus()
  }
}

const detailsOpen = ref(hasContactDetails(draft.value))

watch(status, (value) => {
  // The server spent the token on the failed attempt; a retry needs a new one.
  if (value === 'error') turnstile.value?.reset()
})
</script>

<template>
  <form
    v-if="status !== 'success'"
    class="flex flex-col"
    :class="isModal ? 'gap-6' : 'mt-[clamp(28px,3vw,40px)] max-w-[560px] gap-6'"
    novalidate
    @submit.prevent="handleSubmit"
  >
    <CoreHoneypotField v-model="form.website" />

    <div :class="isModal ? 'grid grid-fit-safe-220 gap-4' : 'flex flex-col gap-6'">
      <div>
        <label class="block eyebrow text-muted" for="lead-name">
          {{ t('home.contact.form.name') }}
        </label>
        <input
          id="lead-name"
          v-model="form.name"
          autocomplete="name"
          type="text"
          required
          :aria-invalid="fieldError('name') ? 'true' : undefined"
          :aria-describedby="fieldError('name') ? 'lead-name-error' : undefined"
          class="mt-2 w-full rounded border border-muted bg-paper px-3.5 py-3 text-base leading-[normal] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-invalid:border-signal"
        >
        <p v-if="fieldError('name')" id="lead-name-error" class="mt-1 flex items-center gap-1.5 font-mono text-xs text-ink">
          <span aria-hidden="true" class="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />{{ fieldError('name') }}
        </p>
      </div>

      <div>
        <label class="block eyebrow text-muted" for="lead-email">
          {{ t('home.contact.form.email') }}
        </label>
        <input
          id="lead-email"
          v-model="form.email"
          type="email"
          required
          autocomplete="email"
          :aria-invalid="fieldError('email') ? 'true' : undefined"
          :aria-describedby="fieldError('email') ? 'lead-email-error' : undefined"
          class="mt-2 w-full rounded border border-muted bg-paper px-3.5 py-3 text-base leading-[normal] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-invalid:border-signal"
        >
        <p v-if="fieldError('email')" id="lead-email-error" class="mt-1 flex items-center gap-1.5 font-mono text-xs text-ink">
          <span aria-hidden="true" class="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />{{ fieldError('email') }}
        </p>
      </div>

    </div>

    <div role="group" aria-labelledby="lead-service-label">
      <div id="lead-service-label" class="eyebrow text-muted">
        {{ t('home.contact.form.service') }}
      </div>
      <div class="mt-2 flex flex-wrap gap-2">
        <ToggleChip
          v-for="option in serviceOptions"
          :key="option"
          size="pill"
          :pressed="form.service === option"
          @click="toggleService(option)"
        >
          {{ t(`home.contact.form.serviceOptions.${option}`) }}
        </ToggleChip>
        <ToggleChip size="pill" :pressed="form.service === undefined" @click="form.service = undefined">
          {{ t('home.contact.form.serviceOptions.unsure') }}
        </ToggleChip>
      </div>
    </div>

    <div>
      <label class="block eyebrow text-muted" for="lead-message">
        {{ t('home.contact.form.message') }}
      </label>
      <textarea
        id="lead-message"
        v-model="form.message"
        rows="4"
        required
        :placeholder="t('home.contact.form.messageHint')"
        :aria-invalid="fieldError('message') ? 'true' : undefined"
        :aria-describedby="fieldError('message') ? 'lead-message-error' : undefined"
        class="mt-2 block w-full rounded border border-muted bg-paper px-3.5 py-3 text-base leading-normal placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-invalid:border-signal"
      />
      <p v-if="fieldError('message')" id="lead-message-error" class="mt-1 flex items-center gap-1.5 font-mono text-xs text-ink">
        <span aria-hidden="true" class="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />{{ fieldError('message') }}
      </p>
    </div>

    <div>
      <button
        type="button"
        class="tap-y flex cursor-pointer items-center gap-2 border-0 bg-transparent p-0 font-mono text-xs uppercase tracking-wider text-ink"
        aria-controls="lead-details"
        :aria-expanded="detailsOpen ? 'true' : 'false'"
        @click="detailsOpen = !detailsOpen"
      >
        <span aria-hidden="true">{{ detailsOpen ? '−' : '+' }}</span>
        {{ t('home.contact.form.details') }}
      </button>
      <div v-show="detailsOpen" id="lead-details" class="mt-4 flex flex-col gap-4">
    <div>
      <label class="block eyebrow text-muted" for="lead-company">
        {{ t('home.contact.form.company') }}
      </label>
      <input
        id="lead-company"
        v-model="form.company"
        type="text"
        autocomplete="organization"
        class="mt-2 w-full rounded border border-muted bg-paper px-3.5 py-3 text-base leading-[normal] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
    </div>
    <div>
      <label class="block eyebrow text-muted" for="lead-budget">
        {{ t('home.contact.form.budget') }}
      </label>
      <select
        id="lead-budget"
        v-model="form.budget"
        class="mt-2 w-full rounded border border-muted bg-paper px-3.5 py-3 text-base leading-[normal] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <option value="">{{ t('home.contact.form.budgetPlaceholder') }}</option>
        <option v-for="key in LEAD_BUDGET_KEYS" :key="key" :value="key">
          {{ t(`home.contact.form.budgetOptions.${key}`) }}
        </option>
      </select>
    </div>

    <div v-if="!isModal">
      <label class="block eyebrow text-muted" for="lead-source">
        {{ t('home.contact.form.source') }}
      </label>
      <input
        id="lead-source"
        v-model="form.source"
        type="text"
        class="mt-2 w-full rounded border border-muted bg-paper px-3.5 py-3 text-base leading-[normal] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
    </div>
      </div>
    </div>

    <CoreTurnstile ref="turnstile" v-model="turnstileToken" action="contact" />

    <div v-if="status === 'error'" role="alert" class="flex flex-col gap-1 rounded border border-ink bg-hatch p-3 text-sm text-ink">
      <p class="m-0">{{ failureMessage }}</p>
      <a :href="`mailto:${settings.contactEmail}`" class="tap-y w-fit font-medium text-ink underline">{{ settings.contactEmail }}</a>
    </div>

    <div class="flex flex-col gap-4" :class="isModal && 'sm:flex-row sm:flex-wrap sm:items-center sm:justify-between'">
      <p class="m-0 text-muted" :class="isModal ? 'max-w-[34ch] text-[13px] leading-normal' : 'text-xs'">
        {{ t('home.contact.form.privacyNotice') }}
        <!-- A new tab, so the draft on this page stays where it is. -->
        <NuxtLink :to="localePath('confidentialitate')" target="_blank" rel="noopener" class="tap-y-inline text-ink underline">{{
          t('home.contact.form.privacyNoticeLink')
        }}<span class="sr-only"> {{ t('a11y.newTab') }}</span></NuxtLink>
      </p>

      <AppButton
        type="submit"
        :variant="isModal ? 'signal' : 'ink'"
        class="w-fit text-center"
        :class="isModal && 'leading-[17px]'"
        :aria-disabled="status === 'pending' ? 'true' : undefined"
      >
        <!-- Both labels share one grid cell, so the button keeps the wider one's width while sending. -->
        <span class="inline-grid">
          <span class="[grid-area:1/1]" :class="status === 'pending' && 'invisible'">{{ t('home.contact.form.submit') }}</span>
          <span class="[grid-area:1/1]" :class="status !== 'pending' && 'invisible'">{{ t('home.contact.form.submitting') }}</span>
        </span>
      </AppButton>
    </div>
  </form>
  <slot v-else name="success">
    <LeadsContactSuccess class="mt-[clamp(28px,3vw,40px)] max-w-[560px]" />
  </slot>
</template>
