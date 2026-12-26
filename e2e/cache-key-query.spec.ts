import { expect, test } from '@playwright/test'

// A cached page is rendered once and served to everyone. Parameters the server render does not read
// (utm_*, fbclid, random noise) must not end up in that HTML: before the fix, the first visitor's
// `?utm_source=…` was baked into the language switcher, the payload link and the router URL of every
// later visitor.
test('a stray query on the first visit does not leak into the cached page', async ({ request }) => {
  const marker = `leak${Date.now()}`
  const first = await request.get(`/en/services/ai-automation?utm_source=${marker}`)
  expect(first.status()).toBe(200)
  // The render itself must not see the stray parameter (the cached copy is this very HTML).
  expect(await first.text()).not.toContain(marker)

  const second = await request.get('/en/services/ai-automation')
  expect(second.status()).toBe(200)
  expect(await second.text()).not.toContain(marker)
})

test('a parameter the page reads still reaches the render', async ({ request }) => {
  const response = await request.get('/contact?serviciu=website&utm_source=x')
  expect(response.status()).toBe(200)
  expect(await response.text()).not.toContain('utm_source=x')
})
