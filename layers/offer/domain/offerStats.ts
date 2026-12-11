export interface OfferFunnel {
  /** Times the card appeared (once per browser session). */
  views: number
  /** Requests left in the card (`leads.source` = reducere-10). */
  leads: number
  /** Other requests whose message mentions the code. */
  codeMentions: number
}

export const OFFER_STATS_PERIODS = ['30d', 'all'] as const
export type OfferStatsPeriod = (typeof OFFER_STATS_PERIODS)[number]

export function isOfferStatsPeriod(value: unknown): value is OfferStatsPeriod {
  return OFFER_STATS_PERIODS.some((period) => period === value)
}

const DAY_MS = 24 * 60 * 60 * 1000

/** Start of the period as ISO, or undefined for all time. */
export function offerStatsSince(period: OfferStatsPeriod, now: Date): string | undefined {
  return period === '30d' ? new Date(now.getTime() - 30 * DAY_MS).toISOString() : undefined
}

/** Requests per 100 views, one decimal; null before the first view. */
export function offerConversion(funnel: OfferFunnel): number | null {
  if (funnel.views === 0) return null
  return Math.round((funnel.leads / funnel.views) * 1000) / 10
}
