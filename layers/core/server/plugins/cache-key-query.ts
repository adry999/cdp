import { filterRenderUrl } from '#layers/core/server/utils/applyCacheKeyQuery'

// Runs before h3 routes the request, the only point where the path every handler (and the page render)
// sees can still change: see applyCacheKeyQuery.ts. Nitro wraps h3App.handler the same way for its
// async context.
export default defineNitroPlugin((nitroApp) => {
  const handler = nitroApp.h3App.handler
  nitroApp.h3App.handler = defineEventHandler((event) => {
    filterRenderUrl(event.node.req)
    return handler(event)
  })
})
