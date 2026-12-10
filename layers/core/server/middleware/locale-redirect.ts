import { LOCALE_ENTRY_VARY } from '#layers/core/server/utils/localeEntryHeaders'
import { getSiteOrigins } from '#layers/core/server/utils/getSiteUrl'
import { originForHost } from '#layers/core/shared/utils/siteOrigins'
import { LOCALE_COOKIE_NAME, isCrawler, resolveLocale } from '#layers/core/shared/utils/resolveLocale'

export default defineEventHandler((event) => {
  const { pathname, search } = getRequestURL(event)
  if (pathname !== '/' && pathname !== '/en') return

  const userAgent = getHeader(event, 'user-agent')
  if (isCrawler(userAgent)) return

  const host = getHeader(event, 'host')
  // On an official domain the domain is the language: the switch links across domains, and a cookie
  // left on one domain would otherwise bounce the visitor between the two home pages.
  const origins = getSiteOrigins(event)
  const onOfficialDomain = origins.ro !== origins.en && originForHost(origins, host) !== undefined
  const cookieLocale = onOfficialDomain ? null : getCookie(event, LOCALE_COOKIE_NAME)
  // Production sits behind Cloudflare, which sets cf-ipcountry.
  const geoCountry = getHeader(event, 'cf-ipcountry')

  const target = resolveLocale({ cookieLocale, geoCountry, host })
  const current = pathname === '/en' ? 'en' : 'ro'

  if (target !== current) {
    // The decision varies per visitor (cookie, geo). A shared HTTP/CDN cache
    // must never store this redirect, or the first visitor's outcome gets
    // served to everyone behind that cache until it expires.
    setResponseHeader(event, 'Cache-Control', 'private, no-store')
    setResponseHeader(event, 'Vary', LOCALE_ENTRY_VARY)
    return sendRedirect(event, `${target === 'en' ? '/en' : '/'}${search}`, 302)
  }

  // Served without redirecting, yet only because of this visitor's cookie, geo or domain: a cache in front
  // must key on the same signals, or it would hand this answer to visitors who should be redirected.
  // The swr route rule of `/` and `/en` replaces this header; plugins/locale-entry-headers.ts sets it again.
  setResponseHeader(event, 'Cache-Control', 'private, no-cache')
  setResponseHeader(event, 'Vary', LOCALE_ENTRY_VARY)
})
