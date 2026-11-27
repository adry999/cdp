import type { LocalizedText } from '#layers/core/shared/types/localizedText'

// Only the settings the public site reads (see layers/content/README.md).
export interface SiteSettings {
  contactEmail: string
  /** E.164, the same number as on the Google Business Profile. */
  phone: string
  /** The same number grouped for reading, shown on the site. */
  phoneDisplay: string
  /**
   * Languages whose pages show the phone. The EN pages are served only on codepedia.studio, which
   * addresses clients abroad, so a Moldovan number is kept off them.
   */
  phoneLocales: readonly (keyof LocalizedText)[]
  /** Official profiles of the studio, published as the Organization's `sameAs`. */
  socialProfiles: readonly string[]
  /** Weekly hours, schema.org day names, 24-hour HH:MM. */
  openingHours: { days: readonly string[]; opens: string; closes: string }
  responseTime: LocalizedText
  ndaNote: LocalizedText
  footerLine: LocalizedText
  copyrightYear: number
}

/** The phone to show on a page in `locale`, or null where the site does not publish it. */
export function publicPhone(
  settings: Pick<SiteSettings, 'phone' | 'phoneDisplay' | 'phoneLocales'>,
  locale: string,
): { phone: string; phoneDisplay: string } | null {
  return (settings.phoneLocales as readonly string[]).includes(locale)
    ? { phone: settings.phone, phoneDisplay: settings.phoneDisplay }
    : null
}
