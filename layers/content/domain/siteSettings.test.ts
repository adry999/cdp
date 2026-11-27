import { describe, expect, it } from 'vitest'
import { publicPhone } from './siteSettings'

const settings = { phone: '+37300000000', phoneDisplay: '+373 00 000 000', phoneLocales: ['ro'] as const }

describe('publicPhone', () => {
  it('shows the phone on the Romanian pages', () => {
    expect(publicPhone(settings, 'ro')).toEqual({ phone: '+37300000000', phoneDisplay: '+373 00 000 000' })
  })

  it('keeps it off the English pages (codepedia.studio)', () => {
    expect(publicPhone(settings, 'en')).toBeNull()
  })
})
