import { describe, expect, it } from 'vitest'
import { useOfferSubmission } from './useOfferSubmission'

const request = { contact: 'ana@example.com', consent: true, lang: 'ro', page: '/', website: '' }

describe('useOfferSubmission', () => {
  it('shows the code the server answers with', async () => {
    const { submit, status, code } = useOfferSubmission({ post: async () => ({ code: 'CDP10' }) })
    expect(await submit(request)).toBe(true)
    expect(status.value).toBe('success')
    expect(code.value).toBe('CDP10')
  })

  it('stops on a field error without calling the server', async () => {
    let calls = 0
    const { submit, fieldError } = useOfferSubmission({
      post: async () => {
        calls += 1
        return { code: 'x' }
      },
    })
    expect(await submit({ ...request, consent: false })).toBe(false)
    expect(fieldError.value).toBe('consent_required')
    expect(calls).toBe(0)
  })

  it('keeps the error of a failed send', async () => {
    const { submit, status, error } = useOfferSubmission({ post: async () => Promise.reject(new Error('down')) })
    expect(await submit(request)).toBe(false)
    expect(status.value).toBe('error')
    expect(error.value).not.toBeNull()
  })
})
