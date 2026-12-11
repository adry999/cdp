import { notifyBestEffort } from '#layers/core/server/utils/notifyBestEffort'
import type { TeamNotifier } from '#layers/leads/server'
import {
  OFFER_SOURCE,
  isOfferHoneypot,
  parseOfferSubmission,
  type OfferFieldError,
  type OfferSubmission,
  type RawOfferSubmission,
} from '#layers/offer/domain/offer'

/** The row written to `leads`: same table as the contact form, told apart by `source`. */
export interface OfferLeadRecord {
  name: string
  email: string | null
  phone: string | null
  message: string
  source: typeof OFFER_SOURCE
  lang: 'ro' | 'en'
  page: string | null
  referrer: string | null
}

export interface SubmitOfferLeadDependencies {
  /** The shared code from NUXT_OFFER_CODE; empty means the offer is off. */
  code: string
  insertLead: (record: OfferLeadRecord) => Promise<void>
  notify: TeamNotifier
  checkRateLimit: () => Promise<boolean>
}

export type SubmitOfferLeadResult =
  | { outcome: 'disabled' }
  | { outcome: 'honeypot' }
  | { outcome: 'invalid'; error: OfferFieldError }
  | { outcome: 'rate_limited' }
  | { outcome: 'accepted'; code: string }

// The admin is Romanian-only; the lead has no name, only how to reach them.
const NO_NAME = '—'

export function toOfferLeadRecord(submission: OfferSubmission, code: string, referrer: string | null): OfferLeadRecord {
  const { contact } = submission
  return {
    name: NO_NAME,
    email: contact.kind === 'email' ? contact.value : null,
    phone: contact.kind === 'phone' ? contact.value : null,
    message: `A cerut reducerea de 10% din cardul de ofertă și a primit codul ${code}.`,
    source: OFFER_SOURCE,
    lang: submission.lang,
    page: submission.page,
    referrer: referrer ? referrer.slice(0, 500) : null,
  }
}

export async function submitOfferLead(
  raw: RawOfferSubmission,
  referrer: string | null,
  deps: SubmitOfferLeadDependencies,
): Promise<SubmitOfferLeadResult> {
  if (!deps.code) return { outcome: 'disabled' }
  if (isOfferHoneypot(raw)) return { outcome: 'honeypot' }

  const parsed = parseOfferSubmission(raw)
  if (!parsed.ok) return { outcome: 'invalid', error: parsed.error }

  if (!(await deps.checkRateLimit())) return { outcome: 'rate_limited' }

  const record = toOfferLeadRecord(parsed.submission, deps.code, referrer)
  await deps.insertLead(record)

  const { contact } = parsed.submission
  await notifyBestEffort(
    deps.notify,
    {
      subject: `Ofertă -10% — ${contact.value}`,
      fields: [
        { label: contact.kind === 'email' ? 'Email' : 'Telefon', value: contact.value },
        { label: 'Pagina', value: record.page ?? '—' },
        { label: 'Limba', value: record.lang === 'en' ? 'engleză' : 'română' },
        { label: 'Cod', value: deps.code },
      ],
      message: { label: 'Mesaj', text: record.message },
      // Replying to the email reaches the visitor only when they left an email.
      ...(contact.kind === 'email' ? { replyTo: contact.value } : {}),
    },
    'offer',
  )

  return { outcome: 'accepted', code: deps.code }
}
