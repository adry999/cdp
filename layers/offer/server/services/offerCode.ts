import type { H3Event } from 'h3'
import { isValidOfferCode } from '#layers/offer/domain/offer'

/** NUXT_OFFER_CODE, or '' (offer off) when unset or not a valid code. */
export function offerCode(event: H3Event): string {
  const code = String(useRuntimeConfig(event).offerCode ?? '').trim()
  if (!code) return ''
  if (!isValidOfferCode(code)) {
    console.warn('[offer] NUXT_OFFER_CODE must be 3–30 letters, digits or dashes; the offer stays off')
    return ''
  }
  return code
}
