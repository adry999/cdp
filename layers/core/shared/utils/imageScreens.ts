// @nuxt/image `screens` (nuxt.config.ts) and the width whitelist of the IPX guard (server/utils/ipxGuard.ts).
// The `sizes` attributes in the components pick slot widths whose 1x and 2x are in this set. The wNNN keys only carry a width.
export const IMAGE_SCREENS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
  w320: 320,
  w400: 400,
  w480: 480,
  w800: 800,
  w960: 960,
  w1600: 1600,
  w1200: 1200,
  w1920: 1920,
}
