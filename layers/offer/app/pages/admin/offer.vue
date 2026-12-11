<script setup lang="ts">
import { offerConversion } from '#layers/offer/domain/offerStats'
import { useOfferStats } from '#layers/offer/state/useOfferStats'

definePageMeta({ layout: 'admin', i18n: false })

const { stats, loadError, period } = await useOfferStats()
const conversion = computed(() => (stats.value ? offerConversion(stats.value) : null))
</script>

<template>
  <div>
    <AdminTopbar title="Ofertă -10%" />

    <div class="flex-1 overflow-y-auto px-6 py-6">
      <div class="mb-4 flex gap-2">
        <ToggleChip size="admin" :pressed="period === '30d'" @click="period = '30d'">Ultimele 30 de zile</ToggleChip>
        <ToggleChip size="admin" :pressed="period === 'all'" @click="period = 'all'">Tot timpul</ToggleChip>
      </div>

      <p v-if="loadError" role="alert" class="rounded border border-signal-text p-8 text-center text-signal-text">
        Statisticile nu au putut fi încărcate — reîncarcă pagina. ({{ loadError.message }})
      </p>
      <template v-else-if="stats">
        <p v-if="!stats.enabled" class="mb-6 max-w-[70ch] rounded border border-hairline p-4 text-[15px]">
          Oferta e oprită: lipsește codul de reducere (NUXT_OFFER_CODE) în configurarea serverului. Cardul nu apare pe
          site și nu se numără nimic.
        </p>

        <table class="w-full max-w-[640px] border-collapse text-left text-[15px]">
          <tbody>
            <tr class="border-b border-hairline">
              <td class="py-3 pr-4">Au văzut cardul</td>
              <td class="py-3 text-right tabular-nums">{{ stats.views }}</td>
            </tr>
            <tr class="border-b border-hairline">
              <td class="py-3 pr-4">
                Au lăsat telefon sau email și au primit codul
                <NuxtLink to="/admin/leads" class="ml-2 text-[13px] text-muted">vezi cererile →</NuxtLink>
              </td>
              <td class="py-3 text-right tabular-nums">{{ stats.leads }}</td>
            </tr>
            <tr class="border-b border-hairline">
              <td class="py-3 pr-4">Cereri de contact în care apare codul</td>
              <td class="py-3 text-right tabular-nums">{{ stats.enabled ? stats.codeMentions : '—' }}</td>
            </tr>
            <tr class="border-b border-ink">
              <td class="py-3 pr-4">Coduri primite la 100 de afișări</td>
              <td class="py-3 text-right tabular-nums">{{ conversion ?? '—' }}</td>
            </tr>
          </tbody>
        </table>

        <p v-if="stats.code" class="mt-4 font-mono text-[13px] text-muted">Cod activ: {{ stats.code }}</p>
        <p class="mt-4 max-w-[70ch] text-[13px] text-muted">
          O afișare e numărată o dată pe sesiune de browser, fără cookie-uri și fără date personale: se salvează doar
          ora. Codul folosit se numără doar când cineva îl scrie într-o cerere de contact; o reducere cerută la telefon
          sau pe email nu apare aici.
        </p>
      </template>
    </div>
  </div>
</template>
