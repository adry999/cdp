<script setup lang="ts">
import type { OfferFieldError } from '#layers/offer/domain/offer'
import { useOfferCard } from '#layers/offer/state/useOfferCard'
import { useOfferSubmission } from '#layers/offer/state/useOfferSubmission'

// The -10% offer: a small card in the bottom corner, not a modal. It doesn't block the page or trap
// focus; the visitor can ignore it, close it, or leave a phone or email and get the code.
const { t, locale } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const menuOpen = useMobileMenuOpen()
const { open, close, hiddenHere } = useOfferCard()
const { status, fieldError, error, code, submit } = useOfferSubmission()

const contact = ref('')
const consent = ref(false)
const website = ref('') // honeypot
const turnstileToken = ref('')
const turnstile = useTemplateRef<{ reset(): void }>('turnstile')
const copied = ref(false)

const ERROR_KEYS: Record<OfferFieldError, string> = {
  required: 'offer.errorRequired',
  invalid_contact: 'offer.errorContact',
  consent_required: 'offer.errorConsent',
}

const failureMessage = computed(() => (error.value?.code === 'rate_limited' ? t('offer.errorRateLimited') : t('offer.error')))

async function handleSubmit() {
  const sent = await submit(
    { contact: contact.value, consent: consent.value, lang: locale.value, page: route.fullPath, website: website.value },
    turnstileToken.value,
  )
  if (!sent && fieldError.value) {
    await nextTick()
    document.getElementById(fieldError.value === 'consent_required' ? 'offer-consent' : 'offer-contact')?.focus()
  }
}

async function copyCode() {
  try {
    await navigator.clipboard.writeText(code.value)
    copied.value = true
  } catch {
    // Clipboard blocked: the code stays on screen to copy by hand.
  }
}

watch(status, (value) => {
  // The server spent the token on the failed attempt; a retry needs a new one.
  if (value === 'error') turnstile.value?.reset()
})
</script>

<template>
  <aside
    v-if="open && !menuOpen && !hiddenHere"
    aria-labelledby="offer-title"
    class="fixed bottom-4 right-4 z-30 w-[min(360px,calc(100vw-2rem))] rounded border border-ink bg-paper p-5 shadow-modal"
  >
    <button
      type="button"
      class="absolute right-1.5 top-1.5 flex h-11 w-11 cursor-pointer items-center justify-center rounded border-0 bg-transparent text-lg leading-none text-muted transition-colors hover:bg-hatch hover:text-ink"
      :aria-label="t('offer.close')"
      @click="close"
    >
      <span aria-hidden="true">✕</span>
    </button>

    <p class="m-0 eyebrow-sm text-signal-text">{{ t('offer.eyebrow') }}</p>
    <h2 id="offer-title" class="m-0 mt-2 pr-8 text-[22px] font-semibold leading-tight text-ink">{{ t('offer.title') }}</h2>

    <form v-if="status !== 'success'" class="mt-3 flex flex-col gap-3" novalidate @submit.prevent="handleSubmit">
      <p class="m-0 text-sm text-muted">{{ t('offer.text') }}</p>
      <CoreHoneypotField v-model="website" />

      <div>
        <label for="offer-contact" class="block eyebrow-sm text-muted">{{ t('offer.contactLabel') }}</label>
        <input
          id="offer-contact"
          v-model="contact"
          type="text"
          autocomplete="email"
          required
          :aria-invalid="fieldError === 'required' || fieldError === 'invalid_contact' ? 'true' : undefined"
          :aria-describedby="fieldError === 'required' || fieldError === 'invalid_contact' ? 'offer-contact-error' : undefined"
          class="mt-1.5 w-full rounded border border-muted bg-paper px-3 py-2.5 text-base leading-[normal] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-invalid:border-signal"
        >
        <p
          v-if="fieldError === 'required' || fieldError === 'invalid_contact'"
          id="offer-contact-error"
          class="m-0 mt-1 font-mono text-xs text-ink"
        >
          {{ t(ERROR_KEYS[fieldError]) }}
        </p>
      </div>

      <div>
        <label class="flex cursor-pointer items-start gap-2.5 text-[13px] leading-snug text-muted">
          <input
            id="offer-consent"
            v-model="consent"
            type="checkbox"
            class="mt-0.5 shrink-0 accent-ink"
            :aria-invalid="fieldError === 'consent_required' ? 'true' : undefined"
            :aria-describedby="fieldError === 'consent_required' ? 'offer-consent-error' : undefined"
          >
          <span>
            {{ t('offer.consent') }}
            <NuxtLink :to="localePath('confidentialitate')" target="_blank" rel="noopener" class="tap-y-inline text-ink underline">{{
              t('offer.privacyLink')
            }}<span class="sr-only"> {{ t('a11y.newTab') }}</span></NuxtLink>
          </span>
        </label>
        <p v-if="fieldError === 'consent_required'" id="offer-consent-error" class="m-0 mt-1 font-mono text-xs text-ink">
          {{ t(ERROR_KEYS.consent_required) }}
        </p>
      </div>

      <CoreTurnstile ref="turnstile" v-model="turnstileToken" action="offer" />

      <LeadsSendFailure v-if="status === 'error'" :message="failureMessage" />

      <AppButton type="submit" variant="signal" class="w-full text-center" :aria-disabled="status === 'pending' ? 'true' : undefined">
        <span class="inline-grid">
          <span class="[grid-area:1/1]" :class="status === 'pending' && 'invisible'">{{ t('offer.submit') }}</span>
          <span class="[grid-area:1/1]" :class="status !== 'pending' && 'invisible'">{{ t('offer.submitting') }}</span>
        </span>
      </AppButton>
    </form>

    <div v-else class="mt-3 flex flex-col gap-3" role="status">
      <p class="m-0 text-sm text-muted">{{ t('offer.successTitle') }}</p>
      <div class="flex items-center justify-between gap-3 rounded border border-dashed border-ink px-3 py-2.5">
        <span class="font-mono text-lg font-semibold tracking-wider text-ink">{{ code }}</span>
        <button type="button" class="tap-y cursor-pointer border-0 bg-transparent p-0 font-mono text-xs uppercase tracking-wider text-ink underline" @click="copyCode">
          {{ copied ? t('offer.copied') : t('offer.copy') }}
        </button>
      </div>
      <p class="m-0 text-[13px] text-muted">{{ t('offer.successText') }}</p>
    </div>
  </aside>
</template>
