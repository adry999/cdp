import { filterCacheKeyUrl } from '#layers/core/server/utils/applyCacheKeyQuery'

// Nitro's routeRules cache (swr) keys an entry on `req.originalUrl || req.url`, query string included,
// and the storage is unbounded: `?utm_x=<random>` would render the page again and keep a new entry
// forever. The server render only reads a few validated parameters (see cacheKeyQuery.ts) and the cached
// /api routes read none; the rest (utm_*, fbclid, hero) is read on the client. plugins/cache-key-query.ts
// already cut the path the render sees; this cuts the cache key, which it left raw for the redirects.
// Named zz- so it runs after the domain, locale and trailing-slash redirects in this folder, which build
// their Location from getRequestURL (originalUrl) and must keep utm_* (an ad landing on / redirected to /en).
export default defineEventHandler((event) => {
  filterCacheKeyUrl(event.node.req)
})
