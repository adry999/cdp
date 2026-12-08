import { describe, expect, it } from 'vitest'
import { filterCacheKeyUrl, filterRenderUrl, type CacheKeyQueryRequest } from './applyCacheKeyQuery'

describe('filterRenderUrl', () => {
  it('strips what the render does not read and keeps the raw URL for the redirects', () => {
    const req: CacheKeyQueryRequest = { method: 'GET', url: '/proiecte?utm_source=fb&tag=web-app' }
    filterRenderUrl(req)
    expect(req.url).toBe('/proiecte?tag=web-app')
    expect(req.originalUrl).toBe('/proiecte?utm_source=fb&tag=web-app')
  })

  it('leaves uncached routes, other methods and clean URLs alone', () => {
    for (const req of [
      { method: 'GET', url: '/admin/leads?x=1' },
      { method: 'POST', url: '/contact?utm_source=x' },
      { method: 'GET', url: '/servicii' },
    ] satisfies CacheKeyQueryRequest[]) {
      const before = { ...req }
      filterRenderUrl(req)
      expect(req).toEqual(before)
    }
  })
})

describe('filterCacheKeyUrl', () => {
  it('cuts the cache key after the redirects ran on the raw URL', () => {
    const req: CacheKeyQueryRequest = { method: 'GET', url: '/en/work', originalUrl: '/en/work?r=9190' }
    filterCacheKeyUrl(req)
    expect(req.originalUrl).toBe('/en/work')
    expect(req.url).toBe('/en/work')
  })

  it('keeps a parameter the page reads in the key', () => {
    const req: CacheKeyQueryRequest = { method: 'GET', url: '/contact?serviciu=website', originalUrl: '/contact?serviciu=website&fbclid=1' }
    filterCacheKeyUrl(req)
    expect(req.originalUrl).toBe('/contact?serviciu=website')
  })
})
