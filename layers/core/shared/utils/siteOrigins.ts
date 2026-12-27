/** The official domain of each locale. Every domain serves every page under the
 * same path, so caches keyed by path stay correct; only canonical, hreflang and
 * the sitemap name a page's official domain. */
export interface SiteOrigins {
  ro: string
  en: string
}

export function toSiteOrigins(config: { siteUrl: string; siteUrlRo?: string }): SiteOrigins {
  const en = config.siteUrl.replace(/\/$/, '')
  const ro = (config.siteUrlRo || en).replace(/\/$/, '')
  return { ro, en }
}

/** The official origin served on `host`, or undefined for any other host (a preview URL, localhost). */
export function originForHost(origins: SiteOrigins, host: string | null | undefined): string | undefined {
  if (!host) return undefined
  const normalized = host.toLowerCase().replace(/^www\./, '')
  return [origins.en, origins.ro].find((origin) => new URL(origin).host.replace(/^www\./, '') === normalized)
}

/**
 * Where a link to `path` in `locale` points when the page is served on `host`: the path itself while the
 * target locale lives on that same domain (or on a preview URL, localhost), else the absolute URL on the
 * locale's official domain. A relative RO link on the EN domain would render the Romanian page there on
 * the client, and the server would 301 it to the RO domain on the next load.
 */
export function localeLinkHref(origins: SiteOrigins, host: string | null | undefined, locale: 'ro' | 'en', path: string): string {
  const current = originForHost(origins, host)
  if (!current || origins.ro === origins.en || current === origins[locale]) return path
  return `${origins[locale]}${path}`
}
