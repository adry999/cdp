import { describe, expect, it } from 'vitest'
import type { TeamNotification } from '#layers/leads/server'
import { submitOfferLead, type OfferLeadRecord, type SubmitOfferLeadDependencies } from './submitOfferLead'

function deps(overrides: Partial<SubmitOfferLeadDependencies> = {}) {
  const inserted: OfferLeadRecord[] = []
  const sent: TeamNotification[] = []
  const value: SubmitOfferLeadDependencies = {
    code: 'CDP10',
    insertLead: async (record) => {
      inserted.push(record)
    },
    notify: async (notification) => {
      sent.push(notification)
      return 'sent'
    },
    checkRateLimit: async () => true,
    ...overrides,
  }
  return { value, inserted, sent }
}

describe('submitOfferLead', () => {
  it('saves an email lead with the offer source, notifies with reply-to and returns the code', async () => {
    const { value, inserted, sent } = deps()
    const result = await submitOfferLead({ contact: 'ana@example.com', consent: true, lang: 'en', page: '/en/services' }, 'https://x', value)
    expect(result).toEqual({ outcome: 'accepted', code: 'CDP10' })
    expect(inserted).toEqual([
      expect.objectContaining({ email: 'ana@example.com', phone: null, source: 'reducere-10', lang: 'en', page: '/en/services', referrer: 'https://x' }),
    ])
    expect(sent[0]?.replyTo).toBe('ana@example.com')
    expect(sent[0]?.fields[0]).toEqual({ label: 'Email', value: 'ana@example.com' })
  })

  it('saves a phone lead without reply-to', async () => {
    const { value, inserted, sent } = deps()
    await submitOfferLead({ contact: '+373 69 123 456', consent: true }, null, value)
    expect(inserted[0]).toEqual(expect.objectContaining({ email: null, phone: '+37369123456' }))
    expect(sent[0]?.replyTo).toBeUndefined()
    expect(sent[0]?.fields[0]).toEqual({ label: 'Telefon', value: '+37369123456' })
  })

  it('still answers when the notification fails', async () => {
    const { value, inserted } = deps({ notify: async () => Promise.reject(new Error('down')) })
    expect(await submitOfferLead({ contact: 'ana@example.com', consent: true }, null, value)).toEqual({ outcome: 'accepted', code: 'CDP10' })
    expect(inserted).toHaveLength(1)
  })

  it('saves nothing when the offer is off, for a bot, an invalid form or over the limit', async () => {
    const off = deps({ code: '' })
    expect(await submitOfferLead({ contact: 'ana@example.com', consent: true }, null, off.value)).toEqual({ outcome: 'disabled' })

    const bot = deps()
    expect(await submitOfferLead({ contact: 'ana@example.com', consent: true, website: 'x' }, null, bot.value)).toEqual({ outcome: 'honeypot' })

    const invalid = deps()
    expect(await submitOfferLead({ contact: 'ana@example.com' }, null, invalid.value)).toEqual({ outcome: 'invalid', error: 'consent_required' })

    const limited = deps({ checkRateLimit: async () => false })
    expect(await submitOfferLead({ contact: 'ana@example.com', consent: true }, null, limited.value)).toEqual({ outcome: 'rate_limited' })

    expect([off, bot, invalid, limited].flatMap((d) => d.inserted)).toEqual([])
  })
})
