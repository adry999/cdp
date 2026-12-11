import { resolveClientIp } from '#layers/core/server/utils/resolveClientIp'
import { createWindowLimiter } from '#layers/offer/domain/offer'
import { offerCode } from '#layers/offer/server/services/offerCode'
import { createOfferRepository } from '#layers/offer/server/repository/offerRepository'
import { recordOfferView } from '#layers/offer/server/services/recordOfferView'

// The card appears at most once per browser session; a looping script stops counting after this.
const limiter = createWindowLimiter({ max: 5, windowMs: 10 * 60 * 1000 })

// Sent with navigator.sendBeacon when the card appears. Anonymous: only the time is stored, no IP,
// user agent or cookie, so no consent is needed. The answer is never read.
export default defineEventHandler(async (event) => {
  const ip = resolveClientIp(getHeaders(event), () => getRequestIP(event))
  const result = await recordOfferView({
    enabled: Boolean(offerCode(event)),
    allow: () => (ip ? limiter.hit(ip) : true),
    insert: createOfferRepository(event).insertView,
  })
  if (result.outcome === 'disabled') throw createError({ statusCode: 404, statusMessage: 'Not found' })
  if (result.outcome === 'rate_limited') throw createError({ statusCode: 429, statusMessage: 'Too many events' })
  setResponseStatus(event, 204)
  return null
})
