import { describe, expect, it } from 'vitest'
import { publicPhone } from './siteSettings'

const ro = { phone: '+37300000000', phoneDisplay: '+373 00 000 000' }
const en = { phone: '+4400000000', phoneDisplay: '+44 00 000 000' }

describe('publicPhone', () => {
  it('gives each language (domain) its own number', () => {
    expect(publicPhone({ phones: { ro, en } }, 'ro')).toEqual(ro)
    expect(publicPhone({ phones: { ro, en } }, 'en')).toEqual(en)
  })

  it('shows no phone on a language without one', () => {
    expect(publicPhone({ phones: { ro, en: null } }, 'en')).toBeNull()
  })

  it('shows no phone for an unknown locale', () => {
    expect(publicPhone({ phones: { ro, en } }, 'de')).toBeNull()
  })
})
