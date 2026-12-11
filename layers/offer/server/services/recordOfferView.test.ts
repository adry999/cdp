import { describe, expect, it } from 'vitest'
import { recordOfferView } from './recordOfferView'

describe('recordOfferView', () => {
  it('counts a view while the offer is on and the caller is under the limit', async () => {
    let inserted = 0
    const insert = async () => {
      inserted += 1
    }
    expect(await recordOfferView({ enabled: true, allow: () => true, insert })).toEqual({ outcome: 'accepted' })
    expect(await recordOfferView({ enabled: false, allow: () => true, insert })).toEqual({ outcome: 'disabled' })
    expect(await recordOfferView({ enabled: true, allow: () => false, insert })).toEqual({ outcome: 'rate_limited' })
    expect(inserted).toBe(1)
  })
})
