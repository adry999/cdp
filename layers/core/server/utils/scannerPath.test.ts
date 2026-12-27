import { describe, expect, it } from 'vitest'
import { isScannerPath } from './scannerPath'

describe('isScannerPath', () => {
  it.each(['/wp-login.php', '/wp-admin/', '/xmlrpc.php', '/.env', '/.git/config', '/en/index.php', '/backup.sql', '/cgi-bin/test'])(
    'matches %s',
    (path) => expect(isScannerPath(path)).toBe(true),
  )

  it.each(['/', '/en', '/proiecte/startica-app', '/sitemap.xml', '/robots.txt', '/llms.txt', '/blog/rss.xml', '/.well-known/security.txt', '/en/blog/wordpress-vs-nuxt'])(
    'leaves %s alone',
    (path) => expect(isScannerPath(path)).toBe(false),
  )
})
