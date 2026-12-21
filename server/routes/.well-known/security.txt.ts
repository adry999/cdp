import { SITE_SETTINGS } from '#layers/content/server'
import { getSiteOrigins } from '#layers/core/server/utils/getSiteUrl'
import { securityTxt } from '#layers/core/server/utils/securityTxt'
import { originForHost } from '#layers/core/shared/utils/siteOrigins'

export default defineEventHandler((event) => {
  const origins = getSiteOrigins(event)
  const baseUrl = originForHost(origins, getRequestHost(event)) ?? origins.en

  setResponseHeader(event, 'content-type', 'text/plain; charset=utf-8')
  setResponseHeader(event, 'cache-control', 'public, max-age=86400')
  return securityTxt(baseUrl, SITE_SETTINGS.contactEmail)
})
