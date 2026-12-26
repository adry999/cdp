import { expect, test } from '@playwright/test'

test('security.txt names a contact and a future expiry', async ({ request }) => {
  const response = await request.get('/.well-known/security.txt')
  expect(response.status()).toBe(200)
  const text = await response.text()
  expect(text).toMatch(/^Contact: mailto:\S+@\S+$/m)
  const expires = text.match(/^Expires: (\S+)$/m)?.[1]
  expect(expires && Date.parse(expires) > Date.now()).toBe(true)
})

test('the web manifest is linked and served', async ({ request }) => {
  const html = await (await request.get('/servicii')).text()
  expect(html).toContain('<link rel="manifest" href="/manifest.json">')
  const manifest = await request.get('/manifest.json')
  expect(manifest.status()).toBe(200)
  expect((await manifest.json()).icons.length).toBeGreaterThan(0)
})
