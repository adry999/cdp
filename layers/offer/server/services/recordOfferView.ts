export interface RecordOfferViewDependencies {
  enabled: boolean
  /** False once the caller is over the limit. */
  allow: () => boolean
  insert: () => Promise<void>
}

export type RecordOfferViewResult = { outcome: 'disabled' } | { outcome: 'rate_limited' } | { outcome: 'accepted' }

export async function recordOfferView(deps: RecordOfferViewDependencies): Promise<RecordOfferViewResult> {
  if (!deps.enabled) return { outcome: 'disabled' }
  if (!deps.allow()) return { outcome: 'rate_limited' }
  await deps.insert()
  return { outcome: 'accepted' }
}
