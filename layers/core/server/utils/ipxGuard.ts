import { IMAGE_QUALITY, IMAGE_SCREENS } from '#layers/core/shared/utils/imageScreens'

// Every width NuxtImg asks for: each screen at 1x and 2x (the og:image uses w_1200).
const WIDTHS = new Set(Object.values(IMAGE_SCREENS).flatMap((width) => [width, width * 2]))
// Height / width of MediaFrame's ratios (16/9, 16/10, 4/3); the lightbox is 16/9.
const RATIOS = [9 / 16, 10 / 16, 3 / 4]

function toInt(value: string | undefined): number {
  const number = Number(value)
  return String(number) === value ? number : Number.NaN
}

function isAllowedModifier(modifier: string): boolean {
  const separator = modifier.indexOf('_')
  const key = modifier.slice(0, separator)
  const value = modifier.slice(separator + 1)
  if (separator < 1) return false
  if (key === 'f') return value === 'webp'
  if (key === 'q') return value === String(IMAGE_QUALITY)
  if (key === 'w') return WIDTHS.has(toInt(value))
  if (key === 's') {
    const [width, height] = value.split('x').map(toInt) as [number, number]
    return WIDTHS.has(width) && RATIOS.some((ratio) => Math.round(width * ratio) === height)
  }
  return false
}

/**
 * Whether an /_ipx/ path only asks for a variant the site itself renders. Each other combination would be a
 * fresh sharp encode, and a loop over widths keeps the Hostinger processes busy.
 */
export function isAllowedIpxPath(pathname: string): boolean {
  const modifiers = pathname.slice('/_ipx/'.length).split('/')[0] ?? ''
  return modifiers === '_' || modifiers.split(/[&,]/).every(isAllowedModifier)
}
