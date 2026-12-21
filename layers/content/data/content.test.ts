import { describe, expect, it } from 'vitest'
import { EMAIL_PATTERN } from '#layers/core/shared/utils/text'
import type { LocalizedText } from '#layers/core/shared/types/localizedText'
import { FAQS } from './faqs'
import { SITE_SETTINGS } from './siteSettings'
import { DEFAULT_CARD_SLUG, TEAM } from './team'

// Guards the manually edited files in this folder: every localized field must
// be filled in both languages, and the structural values must stay valid.
function localizedTexts(): LocalizedText[] {
  return [
    ...FAQS.flatMap((faq) => [faq.question, faq.answer]),
    SITE_SETTINGS.responseTime,
    SITE_SETTINGS.ndaNote,
    SITE_SETTINGS.footerLine,
  ]
}

describe('content data', () => {
  it('requires both ro and en for every localized field', () => {
    for (const text of localizedTexts()) {
      expect(text.ro.trim()).not.toBe('')
      expect(text.en.trim()).not.toBe('')
    }
  })

  it('has at least one FAQ', () => {
    expect(FAQS.length).toBeGreaterThan(0)
  })

  it('has valid contact data', () => {
    expect(EMAIL_PATTERN.test(SITE_SETTINGS.contactEmail)).toBe(true)
    for (const phone of Object.values(SITE_SETTINGS.phones)) {
      if (!phone) continue
      expect(phone.phone).toMatch(/^\+\d{8,15}$/)
      expect(phone.phoneDisplay.replace(/\s/g, '')).toBe(phone.phone)
    }
    // codepedia.studio (EN) never shows a Moldovan number.
    expect(SITE_SETTINGS.phones.en?.phone.startsWith('+373') ?? false).toBe(false)
    expect(SITE_SETTINGS.socialProfiles.every((url) => url.startsWith('https://'))).toBe(true)
    expect(SITE_SETTINGS.clientNames.every((name) => name.trim().length > 0)).toBe(true)
    expect(SITE_SETTINGS.openingHours.opens).toMatch(/^\d{2}:\d{2}$/)
    expect(SITE_SETTINGS.openingHours.closes).toMatch(/^\d{2}:\d{2}$/)
  })

  it('has an integer copyright year', () => {
    expect(Number.isInteger(SITE_SETTINGS.copyrightYear)).toBe(true)
  })

  it('has valid business cards, with unique slugs and the default among them', () => {
    const cards = TEAM.flatMap((member) => (member.card ? [member.card] : []))
    const slugs = cards.map((card) => card.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(slugs).toContain(DEFAULT_CARD_SLUG)
    for (const card of cards) {
      expect(card.slug).toMatch(/^[a-z0-9-]+$/)
      expect(card.phone).toMatch(/^\+\d{8,15}$/)
      expect(EMAIL_PATTERN.test(card.email)).toBe(true)
      expect(card.whatsapp).toMatch(/^(\+\d{8,15})?$/)
      expect(card.telegram).toMatch(/^(\+\d{8,15}|[A-Za-z0-9_]{5,32})?$/)
    }
  })
})
