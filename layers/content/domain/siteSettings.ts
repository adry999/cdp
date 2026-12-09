import type { LocalizedText } from '#layers/core/shared/types/localizedText'

export interface SitePhone {
  /** E.164; on codepedia.md, the same number as on the Google Business Profile. */
  phone: string
  /** The same number grouped for reading, shown on the site. */
  phoneDisplay: string
}

// Only the settings the public site reads (see layers/content/README.md).
export interface SiteSettings {
  contactEmail: string
  /**
   * The phone shown on each language's pages, or null to show none. The RO pages are served only on
   * codepedia.md and the EN pages only on codepedia.studio, so each domain gets its own number.
   */
  phones: Record<keyof LocalizedText, SitePhone | null>
  /** Official profiles of the studio, published as the Organization's `sameAs`. */
  socialProfiles: readonly string[]
  /** Clients shown by name on the homepage: only those whose case study is published, so they agreed to be named. */
  clientNames: readonly string[]
  /** Weekly hours, schema.org day names, 24-hour HH:MM. */
  openingHours: { days: readonly string[]; opens: string; closes: string }
  responseTime: LocalizedText
  ndaNote: LocalizedText
  footerLine: LocalizedText
  copyrightYear: number
}

/** The phone to show on a page in `locale`, or null where the site does not publish one. */
export function publicPhone(settings: Pick<SiteSettings, 'phones'>, locale: string): SitePhone | null {
  return locale === 'ro' || locale === 'en' ? settings.phones[locale] : null
}
