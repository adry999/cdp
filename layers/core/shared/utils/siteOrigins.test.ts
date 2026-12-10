import { describe, expect, it } from 'vitest'
import { localeSwitchHref, originForHost, toSiteOrigins } from './siteOrigins'

const origins = { en: 'https://codepedia.studio', ro: 'https://codepedia.md' }

describe('toSiteOrigins', () => {
  it('uses the RO domain when set and trims trailing slashes', () => {
    expect(toSiteOrigins({ siteUrl: 'https://codepedia.studio/', siteUrlRo: 'https://codepedia.md/' })).toEqual(origins)
  })

  it('falls back to a single origin for both locales', () => {
    expect(toSiteOrigins({ siteUrl: 'http://localhost:3000', siteUrlRo: '' })).toEqual({
      en: 'http://localhost:3000',
      ro: 'http://localhost:3000',
    })
  })
})

describe('originForHost', () => {
  it('matches an official domain, with or without www', () => {
    expect(originForHost(origins, 'codepedia.md')).toBe('https://codepedia.md')
    expect(originForHost(origins, 'www.codepedia.studio')).toBe('https://codepedia.studio')
    expect(originForHost(origins, 'CODEPEDIA.MD')).toBe('https://codepedia.md')
  })

  it('returns undefined for any other host', () => {
    expect(originForHost(origins, 'preview.example.test')).toBeUndefined()
    expect(originForHost(origins, 'evilcodepedia.md')).toBeUndefined()
    expect(originForHost(origins, undefined)).toBeUndefined()
  })
})

describe('localeSwitchHref', () => {
  it('links across to the other official domain', () => {
    expect(localeSwitchHref(origins, 'codepedia.md', 'en', '/en/work/bloom')).toBe('https://codepedia.studio/en/work/bloom')
    expect(localeSwitchHref(origins, 'codepedia.studio', 'ro', '/')).toBe('https://codepedia.md/')
    expect(localeSwitchHref(origins, 'www.codepedia.md', 'en', '/en')).toBe('https://codepedia.studio/en')
  })

  it('keeps the path on the domain of that locale', () => {
    expect(localeSwitchHref(origins, 'codepedia.md', 'ro', '/proiecte/bloom')).toBe('/proiecte/bloom')
    expect(localeSwitchHref(origins, 'codepedia.studio', 'en', '/en')).toBe('/en')
  })

  it('keeps the path on any other host and on a single domain', () => {
    expect(localeSwitchHref(origins, 'localhost:3000', 'en', '/en')).toBe('/en')
    expect(localeSwitchHref(origins, undefined, 'ro', '/')).toBe('/')
    const single = { en: 'https://codepedia.studio', ro: 'https://codepedia.studio' }
    expect(localeSwitchHref(single, 'codepedia.studio', 'ro', '/')).toBe('/')
  })
})
