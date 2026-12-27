import { notifyBestEffort } from '#layers/core/server/utils/notifyBestEffort'
import { saveOrEmail } from '#layers/core/server/utils/saveOrEmail'
import type { LeadRecord, LeadRepository, TeamNotifier, VisitorConfirmer } from '#layers/leads/server'
import {
  buildQualificationSummary,
  isHoneypotTriggered,
  parseQualificationInput,
  type QualificationInput,
  type RawQualificationSubmission,
} from '#layers/qualifier/domain/qualification'
import { resolveRoute } from '#layers/qualifier/domain/routing'

export interface SubmitQualificationDependencies {
  repository: LeadRepository
  notify: TeamNotifier
  confirm: VisitorConfirmer
  checkRateLimit: () => Promise<boolean>
  now: () => Date
}

export type SubmitQualificationResult =
  | { outcome: 'honeypot' }
  | { outcome: 'invalid' }
  | { outcome: 'rate_limited' }
  | { outcome: 'accepted' }

// No dedicated qualifier table — submissions share `leads`; `source` folds in
// internal-only stage/route tags that must never be shown back to the visitor.
function toLeadRecord(input: QualificationInput): LeadRecord {
  return {
    name: input.name,
    email: input.email,
    company: null,
    message: input.notes || `Link / handle: ${input.handle || '—'}`,
    budget: input.budget,
    source: `qualifier:${resolveRoute(input.stage, input.budget)}`,
    lang: input.lang,
    page: input.page || null,
    referrer: null,
    utm: null,
  }
}

export async function submitQualification(
  raw: RawQualificationSubmission,
  deps: SubmitQualificationDependencies,
): Promise<SubmitQualificationResult> {
  if (isHoneypotTriggered(raw)) return { outcome: 'honeypot' }

  const input = parseQualificationInput(raw)
  if (!input) return { outcome: 'invalid' }

  // The limit lives in the same database as the leads: when it is down, saveOrEmail still emails the lead.
  if (!(await deps.checkRateLimit().catch(() => true))) return { outcome: 'rate_limited' }

  // Persisted before any notification attempt: a missing RESEND_API_KEY (or
  // any other delivery failure) must never lose the submission.
  await saveOrEmail(() => deps.repository.insertLead(toLeadRecord(input)), deps.notify, buildQualificationSummary(input, deps.now()), 'qualifier')
  await notifyBestEffort(deps.confirm, { to: input.email, lang: input.lang }, 'qualifier:confirmation')

  return { outcome: 'accepted' }
}
