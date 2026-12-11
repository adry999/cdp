import { toAppError } from '#layers/core/shared/utils/toAppError'
import { turnstileHeaders } from '#layers/core/shared/utils/turnstile'
import type { OfferFunnel, OfferStatsPeriod } from '#layers/offer/domain/offerStats'

export interface OfferLeadRequest {
  contact: string
  consent: boolean
  lang: string
  page: string
  website: string
}

export function postOfferLead(request: OfferLeadRequest, turnstileToken?: string): Promise<{ code: string }> {
  return $fetch<{ code: string }>('/api/offer/lead', { method: 'POST', body: request, headers: turnstileHeaders(turnstileToken) })
}

const VIEW_ENDPOINT = '/api/offer/view'

/** Counts one appearance of the card. Anonymous, fire-and-forget: a failed count never affects the page. */
export function sendOfferView(): void {
  try {
    if (navigator.sendBeacon?.(VIEW_ENDPOINT)) return
  } catch {
    // Fall through to fetch.
  }
  fetch(VIEW_ENDPOINT, { method: 'POST', keepalive: true }).catch(() => {})
}

export interface OfferStats extends OfferFunnel {
  /** False while NUXT_OFFER_CODE is unset: the card is off and nothing is counted. */
  enabled: boolean
  code: string | null
}

/** Admin: the funnel for one period. `fetcher` is useRequestFetch() so SSR forwards the session cookie. */
export async function fetchOfferStats(period: OfferStatsPeriod, fetcher: typeof $fetch = $fetch): Promise<OfferStats> {
  try {
    return await fetcher<OfferStats>('/api/admin/offer/stats', { query: { period } })
  } catch (caught) {
    throw toAppError(caught)
  }
}
