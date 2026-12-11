import { describe, expect, it } from 'vitest'
import { isOfferStatsPeriod, offerConversion, offerStatsSince } from './offerStats'

describe('offerStatsSince', () => {
  it('goes back 30 days or nowhere', () => {
    const now = new Date('2026-12-31T00:00:00.000Z')
    expect(offerStatsSince('30d', now)).toBe('2026-12-01T00:00:00.000Z')
    expect(offerStatsSince('all', now)).toBeUndefined()
  })
})

describe('isOfferStatsPeriod', () => {
  it('knows the two periods', () => {
    expect(isOfferStatsPeriod('30d')).toBe(true)
    expect(isOfferStatsPeriod('7d')).toBe(false)
  })
})

describe('offerConversion', () => {
  it('is requests per 100 views', () => {
    expect(offerConversion({ views: 300, leads: 7, codeMentions: 0 })).toBe(2.3)
    expect(offerConversion({ views: 0, leads: 0, codeMentions: 0 })).toBeNull()
  })
})
