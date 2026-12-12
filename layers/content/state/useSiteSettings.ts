import { pick } from '#layers/core/shared/utils/pick'
import { SITE_SETTINGS } from '#layers/content/data/siteSettings'
import { publicPhone } from '#layers/content/domain/siteSettings'

// Localises `data/siteSettings.ts`.
export function useSiteSettings() {
  const { locale } = useI18n()

  return computed(() => ({
    contactEmail: SITE_SETTINGS.contactEmail,
    // Each language (domain) has its own number; null where none is published (see `phones`).
    phone: publicPhone(SITE_SETTINGS, locale.value)?.phone ?? null,
    phoneDisplay: publicPhone(SITE_SETTINGS, locale.value)?.phoneDisplay ?? null,
    socialProfiles: SITE_SETTINGS.socialProfiles,
    clientNames: SITE_SETTINGS.clientNames,
    openingHours: SITE_SETTINGS.openingHours,
    responseTime: pick(SITE_SETTINGS.responseTime.ro, SITE_SETTINGS.responseTime.en, locale.value),
    ndaNote: pick(SITE_SETTINGS.ndaNote.ro, SITE_SETTINGS.ndaNote.en, locale.value),
    footerLine: pick(SITE_SETTINGS.footerLine.ro, SITE_SETTINGS.footerLine.en, locale.value),
    copyrightYear: SITE_SETTINGS.copyrightYear,
  }))
}
