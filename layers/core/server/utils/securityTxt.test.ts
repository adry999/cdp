import { describe, expect, it } from 'vitest'
import { securityTxt } from './securityTxt'

describe('securityTxt', () => {
  it('lists the contact, a future expiry and the canonical URL of the domain', () => {
    const text = securityTxt('https://codepedia.md', 'contact@codepedia.md', new Date('2026-12-08T09:00:00Z'))
    expect(text).toContain('Contact: mailto:contact@codepedia.md\n')
    expect(text).toContain('Expires: 2027-12-08T00:00:00.000Z\n')
    expect(text).toContain('Canonical: https://codepedia.md/.well-known/security.txt\n')
  })
})
