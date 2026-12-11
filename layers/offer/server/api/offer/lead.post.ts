import { checkRateLimit } from '#layers/core/server/utils/checkRateLimit'
import { readLimitedBody } from '#layers/core/server/utils/readLimitedBody'
import { requireTurnstile } from '#layers/core/server/utils/turnstile'
import { LEAD_RATE_LIMIT, notifyTeam } from '#layers/leads/server'
import type { RawOfferSubmission } from '#layers/offer/domain/offer'
import { offerCode } from '#layers/offer/server/services/offerCode'
import { createOfferRepository } from '#layers/offer/server/repository/offerRepository'
import { submitOfferLead } from '#layers/offer/server/services/submitOfferLead'

// The offer card: saves the contact in `leads` (source reducere-10), tells the team, answers with the code.
export default defineEventHandler(async (event) => {
  const code = offerCode(event)
  if (!code) throw createError({ statusCode: 404, statusMessage: 'Not found' })

  await requireTurnstile(event, 'offer')

  const body: unknown = (await readLimitedBody(event)) ?? {}
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid submission' })
  }

  const result = await submitOfferLead(body as RawOfferSubmission, getHeader(event, 'referer') ?? null, {
    code,
    insertLead: createOfferRepository(event).insertLead,
    notify: notifyTeam,
    checkRateLimit: () => checkRateLimit(event, LEAD_RATE_LIMIT),
  })

  if (result.outcome === 'disabled') throw createError({ statusCode: 404, statusMessage: 'Not found' })
  if (result.outcome === 'invalid') throw createError({ statusCode: 400, statusMessage: 'Invalid submission' })
  if (result.outcome === 'rate_limited') throw createError({ statusCode: 429, statusMessage: 'Too many requests' })
  // A bot gets the same answer shape without a real code, so it cannot tell it was caught.
  if (result.outcome === 'honeypot') return { code: '' }
  return { code: result.code }
})
