import { describe, expect, it } from 'vitest'
import {
  createWindowLimiter,
  isOfferHoneypot,
  isValidOfferCode,
  parseOfferContact,
  parseOfferSubmission,
  scrollRatio,
} from './offer'

describe('parseOfferContact', () => {
  it('accepts an email', () => {
    expect(parseOfferContact(' ana@example.com ')).toEqual({ kind: 'email', value: 'ana@example.com' })
  })

  it('accepts a phone and keeps only + and the digits', () => {
    expect(parseOfferContact('+373 (69) 123-456')).toEqual({ kind: 'phone', value: '+37369123456' })
    expect(parseOfferContact('069 123 456')).toEqual({ kind: 'phone', value: '069123456' })
  })

  it('rejects anything else', () => {
    expect(parseOfferContact('ana@')).toBeNull()
    expect(parseOfferContact('12345')).toBeNull()
    expect(parseOfferContact('call me maybe')).toBeNull()
    expect(parseOfferContact('1234567890123456')).toBeNull()
    expect(parseOfferContact(42)).toBeNull()
    expect(parseOfferContact('')).toBeNull()
  })
})

describe('parseOfferSubmission', () => {
  it('needs a contact, then a valid one, then the consent', () => {
    expect(parseOfferSubmission({ consent: true })).toEqual({ ok: false, error: 'required' })
    expect(parseOfferSubmission({ contact: 'nope', consent: true })).toEqual({ ok: false, error: 'invalid_contact' })
    expect(parseOfferSubmission({ contact: 'ana@example.com' })).toEqual({ ok: false, error: 'consent_required' })
    expect(parseOfferSubmission({ contact: 'ana@example.com', consent: 'true' })).toEqual({ ok: false, error: 'consent_required' })
  })

  it('normalizes language and page', () => {
    const parsed = parseOfferSubmission({ contact: '069123456', consent: true, lang: 'de', page: '/servicii\r\n/x' })
    expect(parsed).toEqual({
      ok: true,
      submission: { contact: { kind: 'phone', value: '069123456' }, lang: 'ro', page: '/servicii /x' },
    })
  })
})

describe('isOfferHoneypot', () => {
  it('is true only for a filled hidden field', () => {
    expect(isOfferHoneypot({ website: 'x' })).toBe(true)
    expect(isOfferHoneypot({ website: '' })).toBe(false)
    expect(isOfferHoneypot({})).toBe(false)
  })
})

describe('isValidOfferCode', () => {
  it('allows letters, digits and dashes only', () => {
    expect(isValidOfferCode('CDP-10')).toBe(true)
    expect(isValidOfferCode('10%')).toBe(false)
    expect(isValidOfferCode('ab')).toBe(false)
  })
})

describe('scrollRatio', () => {
  it('is the share of the scrollable height already passed', () => {
    expect(scrollRatio(600, 1000, 2000)).toBe(0.6)
    expect(scrollRatio(-10, 1000, 2000)).toBe(0)
    expect(scrollRatio(5000, 1000, 2000)).toBe(1)
  })

  it('keeps a page that does not scroll at 0', () => {
    expect(scrollRatio(0, 1000, 800)).toBe(0)
  })
})

describe('createWindowLimiter', () => {
  it('allows max hits per key per window, then resets', () => {
    let time = 0
    const limiter = createWindowLimiter({ max: 2, windowMs: 1000, now: () => time })
    expect(limiter.hit('a')).toBe(true)
    expect(limiter.hit('a')).toBe(true)
    expect(limiter.hit('a')).toBe(false)
    expect(limiter.hit('b')).toBe(true)
    time = 1000
    expect(limiter.hit('a')).toBe(true)
  })
})
