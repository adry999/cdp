import { filterCacheKeyQuery, usesCacheKeyQuery } from '#layers/core/shared/utils/cacheKeyQuery'

/** The node request fields the two rewrites below read and write. */
export interface CacheKeyQueryRequest {
  method?: string
  url?: string
  originalUrl?: string
}

function filtered(req: CacheKeyQueryRequest, url: string): string | null {
  if (!usesCacheKeyQuery(req.method ?? 'GET', url)) return null
  const result = filterCacheKeyQuery(url)
  return result === url ? null : result
}

/**
 * Step 1, before h3 routes the request (plugins/cache-key-query.ts): the path every handler sees.
 * h3 resets `event.path` and `req.url` from the URL it was given before each handler, so a middleware
 * cannot change what the page render reads; only this early rewrite can. Without it, a cached page was
 * rendered with the first visitor's `?utm_…` and served, links and router URL included, to everyone.
 * `originalUrl` keeps the raw URL: the redirect middlewares build their Location from it and must keep utm_*.
 */
export function filterRenderUrl(req: CacheKeyQueryRequest): void {
  const url = req.url || ''
  const result = filtered(req, url)
  if (result === null) return
  req.originalUrl = req.originalUrl || url
  req.url = result
}

/**
 * Step 2, after the redirects (middleware/zz-cache-key-query.ts): the cache key. Nitro's swr cache keys an
 * entry on `req.originalUrl || req.url`, which step 1 left raw for the redirects.
 */
export function filterCacheKeyUrl(req: CacheKeyQueryRequest): void {
  const current = req.originalUrl || req.url || ''
  const result = filtered(req, current)
  if (result === null) return
  req.url = result
  req.originalUrl = result
}
