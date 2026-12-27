import { checkCronAuth } from '#layers/core/server/utils/checkCronAuth'
import { pingDatabase } from '#layers/core/server/repository/healthRepository'

// Hit daily by an uptime monitor so the free Supabase plan is not paused for inactivity. It also turns red when
// a deploy lost a key the forms need, which nothing else would show until a visitor's submission failed.
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const auth = checkCronAuth(config.cronSecret, getHeader(event, 'authorization'))
  if (auth === 'disabled') throw createError({ statusCode: 404 })
  if (auth === 'unauthorized') throw createError({ statusCode: 401 })

  const error = await pingDatabase(event)
  if (error) {
    console.warn('[health] database ping failed:', error.message)
    throw createError({ statusCode: 503, statusMessage: 'Unavailable' })
  }

  const missing = [
    // Without the secret both forms answer 503 (core/server/utils/turnstile.ts).
    ...(config.turnstileSecretKey && config.public.turnstileSiteKey ? [] : ['turnstile']),
    // Resend's sandbox sender only delivers to the Resend account owner.
    ...(config.resendApiKey && !config.mailFrom.endsWith('@resend.dev>') ? [] : ['mail']),
    // Without it the origin guard is off, and the Hostinger origin answers around Cloudflare.
    ...(config.originSecret ? [] : ['origin']),
  ]
  if (missing.length) {
    console.warn('[health] missing config:', missing.join(', '))
    setResponseStatus(event, 503)
    return { ok: false, missing }
  }
  return { ok: true }
})
