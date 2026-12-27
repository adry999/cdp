import type { H3Event } from 'h3'
import { isAllowedIpxPath } from '#layers/core/server/utils/ipxGuard'
import { isScannerPath } from '#layers/core/server/utils/scannerPath'

function reject(event: H3Event, status: number, text: string): string {
  setResponseStatus(event, status)
  setResponseHeader(event, 'Cache-Control', 'public, max-age=86400')
  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  return text
}

// Answers scanner probes and unknown image variants with plain text, before an SSR render or a sharp encode.
export default defineEventHandler((event) => {
  const { pathname } = getRequestURL(event)
  if (isScannerPath(pathname)) return reject(event, 404, 'Not found')
  if (pathname.startsWith('/_ipx/') && !isAllowedIpxPath(pathname)) return reject(event, 400, 'Unsupported image variant')
})
