import { EMAIL_PATTERN, clipLine } from '#layers/core/shared/utils/text'

/** `leads.source` of every request sent from the offer card; the admin and the funnel count by it. */
export const OFFER_SOURCE = 'reducere-10'

/** Share of the page (0–1) the visitor has scrolled past before the card appears. */
export const OFFER_SCROLL_THRESHOLD = 0.6

/** Route base names (no locale suffix) where the card never appears: the visitor is already writing to us, or reading the legal text. */
export const OFFER_HIDDEN_ROUTES: readonly string[] = ['contact', 'confidentialitate']

/** The one code, set in NUXT_OFFER_CODE: letters, digits and dashes, so it reads well and is safe in a LIKE pattern. */
const OFFER_CODE_PATTERN = /^[A-Za-z0-9-]{3,30}$/

export function isValidOfferCode(code: string): boolean {
  return OFFER_CODE_PATTERN.test(code)
}

const CONTACT_MAX = 254
const PAGE_MAX = 500
// A phone number: digits with the usual separators, 7 to 15 digits in all (E.164 allows 15).
const PHONE_CHARS = /^\+?[0-9\s().-]+$/

export type OfferContact = { kind: 'email'; value: string } | { kind: 'phone'; value: string }

/** An email or a phone number; null when it is neither. A phone keeps only `+` and the digits. */
export function parseOfferContact(raw: unknown): OfferContact | null {
  const value = clipLine(raw, CONTACT_MAX)
  if (!value) return null
  if (value.includes('@')) return EMAIL_PATTERN.test(value) ? { kind: 'email', value } : null
  if (!PHONE_CHARS.test(value)) return null
  const digits = value.replace(/\D/g, '')
  if (digits.length < 7 || digits.length > 15) return null
  return { kind: 'phone', value: `${value.trimStart().startsWith('+') ? '+' : ''}${digits}` }
}

export interface RawOfferSubmission {
  contact?: unknown
  consent?: unknown
  lang?: unknown
  page?: unknown
  website?: unknown
}

export type OfferFieldError = 'required' | 'invalid_contact' | 'consent_required'

export interface OfferSubmission {
  contact: OfferContact
  lang: 'ro' | 'en'
  page: string | null
}

export type ParsedOfferSubmission = { ok: true; submission: OfferSubmission } | { ok: false; error: OfferFieldError }

export function parseOfferSubmission(raw: RawOfferSubmission): ParsedOfferSubmission {
  if (!clipLine(raw.contact, CONTACT_MAX)) return { ok: false, error: 'required' }
  const contact = parseOfferContact(raw.contact)
  if (!contact) return { ok: false, error: 'invalid_contact' }
  if (raw.consent !== true) return { ok: false, error: 'consent_required' }
  return {
    ok: true,
    submission: {
      contact,
      lang: raw.lang === 'en' ? 'en' : 'ro',
      page: clipLine(raw.page, PAGE_MAX) || null,
    },
  }
}

/** Honeypot: people never see the field, bots fill it. */
export function isOfferHoneypot(raw: RawOfferSubmission): boolean {
  return typeof raw.website === 'string' && raw.website.length > 0
}

/** How far down the page the visitor is, 0–1. A page that doesn't scroll stays at 0: the card waits for a scroll. */
export function scrollRatio(scrollY: number, viewportHeight: number, documentHeight: number): number {
  const scrollable = documentHeight - viewportHeight
  if (scrollable <= 0) return 0
  return Math.min(1, Math.max(0, scrollY / scrollable))
}

/** Fixed-window counter per key, in memory (each Hostinger app is one long-lived Node process). */
export function createWindowLimiter(options: { max: number; windowMs: number; now?: () => number }) {
  const now = options.now ?? Date.now
  const windows = new Map<string, { start: number; hits: number }>()
  return {
    hit(key: string): boolean {
      const time = now()
      const current = windows.get(key)
      if (!current || time - current.start >= options.windowMs) {
        if (!current) for (const [k, w] of windows) if (time - w.start >= options.windowMs) windows.delete(k)
        windows.set(key, { start: time, hits: 1 })
        return true
      }
      current.hits += 1
      return current.hits <= options.max
    },
  }
}
