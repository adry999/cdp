import { withoutTrailingSlash } from '#layers/core/shared/utils/localeRoutes'
import { originForHost, type SiteOrigins } from '#layers/core/shared/utils/siteOrigins'

// Assets, the API, the admin, crawler files and Nuxt's internal error/island renders belong to no language;
// they stay on whichever domain asked (an EN 404 is rendered through /__nuxt_error on the EN host).
const NOT_A_PAGE = /^\/(?:api|admin|_nuxt|_ipx|_fonts|__nuxt_content|__nuxt_error|__nuxt_island|brand)(?:\/|$)|\.[a-z0-9]{2,5}$/i

// The blog feeds have an extension but belong to a language: `/blog/rss.xml` is Romanian, `/en/blog/rss.xml` English.
const LOCALIZED_FEED = /^\/(?:en\/)?blog\/rss\.xml$/

/**
 * Where a request for a page should go so each page is only served on its language's official domain:
 * Romanian paths on the RO domain, `/en/...` paths on the EN domain (also from `www.`). Null when the
 * request already is on the right domain, for any other host (preview URL, localhost) and for `/`, which
 * locale-redirect decides (the EN domain's `/` goes to its own `/en`). `/en` on the RO domain is an English page.
 */
export function domainRedirectTarget(input: {
  origins: SiteOrigins
  host: string | null | undefined
  pathname: string
  search: string
}): string | null {
  const { origins, host, pathname, search } = input
  if (!host || origins.ro === origins.en || !originForHost(origins, host)) return null
  if (pathname === '/' || (NOT_A_PAGE.test(pathname) && !LOCALIZED_FEED.test(pathname))) return null

  const official = origins[pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'ro']
  if (host.toLowerCase() === new URL(official).host) return null
  return `${official}${withoutTrailingSlash(pathname) ?? pathname}${search}`
}
