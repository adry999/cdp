import { globSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { IMAGE_SCREENS } from '#layers/core/shared/utils/imageScreens'
import { isAllowedIpxPath } from './ipxGuard'

const FILE = '/https://media.codepedia.md/projects/startica-app/cover-1600x900.png'

describe('isAllowedIpxPath', () => {
  it.each([
    'f_webp&q_90&s_400x225',
    'f_webp&q_90&s_2560x1440',
    'f_webp&q_90&s_400x250',
    'f_webp&q_90&s_960x720',
    'w_1200',
    '_',
  ])('accepts the variant the site renders: %s', (modifiers) => {
    expect(isAllowedIpxPath(`/_ipx/${modifiers}${FILE}`)).toBe(true)
  })

  it.each([
    'f_webp&q_90&s_401x225',
    'f_webp&q_90&s_400x226',
    'f_webp&q_100&s_400x225',
    'f_png&q_90&s_400x225',
    'w_0800',
    'w_99999',
    'blur_10&w_400',
    'w',
    '',
  ])('refuses any other variant: %s', (modifiers) => {
    expect(isAllowedIpxPath(`/_ipx/${modifiers}${FILE}`)).toBe(false)
  })

  it('covers every slot width the components ask for in `sizes`', () => {
    const allowed = new Set<number>(Object.values(IMAGE_SCREENS))
    const files = globSync('{app,layers}/**/*.vue')
    const slots = files.flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/\b\d+:(\d+)px\b/g)].map((match) => ({ file, width: Number(match[1]) })),
    )
    expect(slots.length).toBeGreaterThan(0)
    expect(slots.filter(({ width }) => !allowed.has(width))).toEqual([])
  })
})
