import { requireAdmin } from '#layers/core/server/utils/requireAdmin'
import { isOfferStatsPeriod, offerStatsSince } from '#layers/offer/domain/offerStats'
import { offerCode } from '#layers/offer/server/services/offerCode'
import { createOfferRepository } from '#layers/offer/server/repository/offerRepository'

// Admin: the -10% offer funnel. Server-side because the code lives in the server config.
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { period } = getQuery(event)
  const since = offerStatsSince(isOfferStatsPeriod(period) ? period : '30d', new Date())
  const code = offerCode(event)
  const funnel = await createOfferRepository(event).funnel(code || null, since)
  return { enabled: Boolean(code), code: code || null, ...funnel }
})
