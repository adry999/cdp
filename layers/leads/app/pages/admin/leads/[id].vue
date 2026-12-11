<script setup lang="ts">
import { formatAdminDate, formatAdminTime } from '#layers/core/shared/utils/formatAdminDate'
import { LEAD_STATUSES, leadBudgetLabel, leadServiceLabel, leadStageLabel, leadStatusLabel } from '#layers/leads/domain/lead'
import { LEAD_RETENTION_MONTHS, leadPurgeDate } from '#layers/leads/domain/leadRetention'
import { useLeadsAdminDetail } from '#layers/leads/state/useLeadsAdminDetail'

definePageMeta({ layout: 'admin', i18n: false })

const route = useRoute()
const { lead, loadError, notesState, notesSavedAt, statusError, actionError, updateStatus, saveNotes, archive, unarchive, remove } =
  await useLeadsAdminDetail(String(route.params.id))

// No row and no error means the id does not exist; a failed load is reported, not shown as "missing".
if (!lead.value && !loadError.value) {
  throw createError({ statusCode: 404, statusMessage: 'Lead not found', fatal: true })
}

const notes = ref(lead.value?.notes ?? '')
// The privacy policy promises the deletion; the admin sees when, before it happens.
const purgeNote = computed(() => {
  if (!lead.value) return ''
  const date = leadPurgeDate(lead.value)
  if (!date) return 'Nu se șterge automat: solicitarea e câștigată.'
  return `Se șterge automat după ${formatAdminDate(date.toISOString())}, la ${LEAD_RETENTION_MONTHS} luni de la ultima activitate (stare sau note). Solicitările câștigate nu se șterg.`
})
const confirmingRemove = ref(false)
const confirmingArchive = ref(false)

// The notes still save on blur; after a save the line says when, so it reads differently from before.
const notesLabel = computed(() => {
  if (notesState.value === 'pending') return 'Se salvează…'
  if (notesState.value === 'error') return 'Notele nu au fost salvate — încearcă din nou'
  if (notesState.value === 'success' && notesSavedAt.value) return `Salvat · ${formatAdminTime(notesSavedAt.value)}`
  return 'Salvat automat la ieșirea din câmp'
})
</script>

<template>
  <div v-if="lead">
    <AdminTopbar :title="lead.name" :back="{ to: lead.archived_at ? '/admin/leads?view=archived' : '/admin/leads', label: 'Solicitări' }">
      <template #actions>
        <AppButton v-if="lead.email" :href="`mailto:${encodeURIComponent(lead.email)}?subject=${encodeURIComponent('Re: solicitarea ta pe CODEPEDIA')}`" variant="ink">
          Răspunde
        </AppButton>
        <!-- The -10% offer card may leave only a phone number. -->
        <AppButton v-else-if="lead.phone" :href="`tel:${lead.phone}`" variant="ink">
          Sună
        </AppButton>
      </template>
    </AdminTopbar>

    <div class="flex-1 overflow-y-auto px-6 py-6">
      <div class="flex max-w-[720px] flex-col gap-8">
        <section class="rounded border border-hairline p-6">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <div class="eyebrow text-muted">Nume</div>
              <div class="mt-1 text-[15px]">{{ lead.name }}</div>
            </div>
            <div>
              <div class="eyebrow text-muted">Email</div>
              <div class="mt-1 break-all text-[15px]">
                <a v-if="lead.email" :href="`mailto:${encodeURIComponent(lead.email)}`" class="tap-y">{{ lead.email }}</a>
                <template v-else>—</template>
              </div>
            </div>
            <div v-if="lead.phone">
              <div class="eyebrow text-muted">Telefon</div>
              <div class="mt-1 break-all text-[15px]"><a :href="`tel:${lead.phone}`" class="tap-y">{{ lead.phone }}</a></div>
            </div>
            <div>
              <div class="eyebrow text-muted">Companie</div>
              <div class="mt-1 text-[15px]">{{ lead.company || '—' }}</div>
            </div>
            <div>
              <div class="eyebrow text-muted">Buget</div>
              <div class="mt-1 text-[15px]">{{ leadBudgetLabel(lead.budget) }}</div>
            </div>
            <div>
              <div class="eyebrow text-muted">Serviciu</div>
              <div class="mt-1 text-[15px]">{{ leadServiceLabel(lead.service) }}</div>
            </div>
            <div>
              <div class="eyebrow text-muted">Etapă</div>
              <div class="mt-1 text-[15px]">{{ leadStageLabel(lead.stage) }}</div>
            </div>
          </div>
          <div class="mt-4 border-t border-hairline pt-4">
            <div class="eyebrow text-muted">Mesaj</div>
            <p class="mt-2 whitespace-pre-wrap text-[15px]">{{ lead.message }}</p>
          </div>
        </section>

        <section class="rounded border border-hairline p-6">
          <div class="eyebrow text-muted">Sursă</div>
          <div class="mt-3 grid grid-cols-2 gap-4">
            <div>
              <div class="eyebrow-sm text-muted">Cum a aflat</div>
              <div class="mt-1 text-[15px] text-muted">{{ lead.source || '—' }}</div>
            </div>
            <div>
              <div class="eyebrow-sm text-muted">Pagină</div>
              <div class="mt-1 text-[15px] text-muted">{{ lead.page || '—' }}</div>
            </div>
            <div>
              <div class="eyebrow-sm text-muted">Referrer</div>
              <div class="mt-1 truncate text-[15px] text-muted">{{ lead.referrer || '—' }}</div>
            </div>
            <div>
              <div class="eyebrow-sm text-muted">UTM</div>
              <div class="mt-1 truncate text-[15px] text-muted">
                {{ lead.utm ? Object.entries(lead.utm).map(([k, v]) => `${k}=${v}`).join(' · ') : '—' }}
              </div>
            </div>
            <div>
              <div class="eyebrow-sm text-muted">Limbă</div>
              <div class="mt-1 text-[15px] text-muted">{{ lead.lang }}</div>
            </div>
            <div>
              <div class="eyebrow-sm text-muted">Dată</div>
              <div class="mt-1 text-[15px] text-muted">{{ formatAdminDate(lead.created_at, { withTime: true }) }}</div>
            </div>
          </div>
        </section>

        <section class="rounded border border-hairline p-6">
          <div class="eyebrow text-muted">Stare</div>
          <div class="mt-3 flex flex-wrap gap-2">
            <ToggleChip
              v-for="status in LEAD_STATUSES"
              :key="status"
              size="admin"
              :pressed="lead.status === status"
              @click="updateStatus(status)"
            >
              {{ leadStatusLabel(status) }}
            </ToggleChip>
          </div>
          <p v-if="statusError" role="alert" class="m-0 mt-3 text-sm text-signal-text">
            {{ statusError.message }}
          </p>
          <p class="m-0 mt-3 text-sm text-muted">{{ purgeNote }}</p>
        </section>

        <section class="rounded border border-hairline p-6">
          <AdminField v-model="notes" label="Note interne" as="textarea" rows="4" @blur="saveNotes(notes)" />
          <p
            aria-live="polite"
            class="mt-1 eyebrow-sm"
            :class="notesState === 'error' ? 'text-signal-text' : 'text-muted'"
          >
            {{ notesLabel }}
          </p>
        </section>

        <p v-if="actionError" role="alert" class="eyebrow text-signal-text">
          {{ actionError.message }}
        </p>

        <div class="flex flex-wrap items-center gap-6">
          <AppButton v-if="lead.archived_at" variant="outline" class="w-fit" @click="unarchive">Dezarhivează</AppButton>
          <div v-else-if="confirmingArchive" class="flex gap-3 eyebrow">
            <button type="button" class="tap-text text-signal-text" @click="archive">
              Sigur? Arhivează
            </button>
            <button
              type="button"
              class="tap-text text-muted hover:text-ink"
              @click="confirmingArchive = false"
            >
              Anulează
            </button>
          </div>
          <AppButton v-else variant="outline" class="w-fit" @click="confirmingArchive = true">Arhivează</AppButton>
          <div class="flex gap-3 eyebrow">
            <template v-if="confirmingRemove">
              <button type="button" class="tap-text text-signal-text" @click="remove">
                Sigur? Șterge definitiv
              </button>
              <button
                type="button"
                class="tap-text text-muted hover:text-ink"
                @click="confirmingRemove = false"
              >
                Anulează
              </button>
            </template>
            <button
              v-else
              type="button"
              class="tap-text text-muted hover:text-signal-text"
              @click="confirmingRemove = true"
            >
              Șterge definitiv
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div v-else>
    <AdminTopbar title="Solicitare" :back="{ to: '/admin/leads', label: 'Solicitări' }" />
    <div class="flex-1 px-6 py-6">
      <p role="alert" class="rounded border border-signal-text p-8 text-center text-signal-text">
        Solicitarea nu a putut fi încărcată — reîncarcă pagina. ({{ loadError?.message }})
      </p>
    </div>
  </div>
</template>
