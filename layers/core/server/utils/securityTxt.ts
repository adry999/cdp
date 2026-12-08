const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000

/**
 * RFC 9116 security.txt for `baseUrl`. `Expires` is required and must stay in the future, so it is
 * computed per request (a year ahead) instead of a date in a static file that would silently lapse.
 */
export function securityTxt(baseUrl: string, contactEmail: string, now: Date = new Date()): string {
  const expires = new Date(now.getTime() + ONE_YEAR_MS)
  expires.setUTCHours(0, 0, 0, 0)
  return [
    `Contact: mailto:${contactEmail}`,
    `Expires: ${expires.toISOString()}`,
    'Preferred-Languages: ro, en',
    `Canonical: ${baseUrl}/.well-known/security.txt`,
    '',
  ].join('\n')
}
