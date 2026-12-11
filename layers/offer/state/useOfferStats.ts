import { toAppError } from '#layers/core/shared/utils/toAppError'
import { fetchOfferStats } from '#layers/offer/data/offerRepository'
import type { OfferStatsPeriod } from '#layers/offer/domain/offerStats'

export async function useOfferStats() {
  const fetcher = useRequestFetch()
  const period = ref<OfferStatsPeriod>('30d')
  const { data, error } = await useAsyncData('admin-offer-stats', () => fetchOfferStats(period.value, fetcher as typeof $fetch), {
    watch: [period],
  })
  const loadError = computed(() => (error.value ? toAppError(error.value) : null))
  return { stats: data, loadError, period }
}
