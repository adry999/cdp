import { describe, expect, it } from 'vitest'
import { localeLinkHref, originForHost, toSiteOrigins } from './siteOrigins'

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

describe('localeLinkHref', () => {
  it('points at the other official domain when the locale lives there', () => {
    expect(localeLinkHref(origins, 'codepedia.studio', 'ro', '/proiecte?tag=web-app')).toBe('https://codepedia.md/proiecte?tag=web-app')
    expect(localeLinkHref(origins, 'codepedia.md', 'en', '/en/work')).toBe('https://codepedia.studio/en/work')
  })

  it('stays relative on the same domain, on other hosts and with a single origin', () => {
    expect(localeLinkHref(origins, 'codepedia.md', 'ro', '/proiecte')).toBe('/proiecte')
    expect(localeLinkHref(origins, 'localhost:3000', 'ro', '/proiecte')).toBe('/proiecte')
    const single = { en: 'http://localhost:3000', ro: 'http://localhost:3000' }
    expect(localeLinkHref(single, 'localhost:3000', 'en', '/en')).toBe('/en')
  })
})
