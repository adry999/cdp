<script setup lang="ts">
import { localeLinkHref, toSiteOrigins } from '#layers/core/shared/utils/siteOrigins'

const { locale } = useI18n()
const { setLocaleOverride } = useLocaleOverride()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const getRouteBaseName = useRouteBaseName()
const route = useRoute()
const slugs = useLocalizedSlugs()
const origins = toSiteOrigins(useRuntimeConfig().public)

const LANGS = ['ro', 'en'] as const
const linkClass = 'flex min-h-11 min-w-11 items-center justify-center no-underline hover:no-underline nav:min-h-8 nav:min-w-8'

// A page whose slug differs per locale sets it while it renders, after this header: the server
// cannot know it here and the client's first render would disagree with the server HTML. On those
// routes (they carry a `slug` param) the links are built after mount only, the fallback being the
// same text unlinked. Every other route has the same target on both sides, so its links are
// rendered on the server too and crawlers without JS can follow them.
const isSlugRoute = computed(() => route.params.slug !== undefined)
const mounted = ref(false)
// The host is read in the browser: a cached render has no request host (Nitro keeps only `varies` headers).
const host = ref<string | null>(null)
onMounted(() => {
  mounted.value = true
  host.value = window.location.host
})
const linksReady = computed(() => !isSlugRoute.value || mounted.value)

function pathFor(lang: (typeof LANGS)[number]): string {
  const baseName = getRouteBaseName(route)
  if (slugs.value && typeof baseName === 'string') {
    return localePath({ name: baseName, params: { slug: slugs.value[lang] }, query: route.query }, lang)
  }
  return switchLocalePath(lang)
}

// Each language has its own domain: once mounted, the other one's link is absolute, a full page load
// there. Before that (and without JS) it stays relative; the server answers it with a 301 to that domain.
function targetFor(lang: (typeof LANGS)[number]): string {
  return localeLinkHref(origins, host.value, lang, pathFor(lang))
}
</script>

<template>
  <span class="flex items-center gap-1.5">
    <span v-if="linksReady" class="contents">
      <template v-for="(lang, index) in LANGS" :key="lang">
        <span v-if="index > 0" aria-hidden="true" class="text-rule">/</span>
        <NuxtLink
          :to="targetFor(lang)"
          :hreflang="lang"
          :lang="lang"
          :class="[linkClass, locale === lang ? 'text-ink hover:text-signal-text' : 'text-muted hover:text-signal-text']"
          :aria-current="locale === lang ? 'true' : undefined"
          @click="setLocaleOverride(lang)"
        >
          {{ lang.toUpperCase() }}
        </NuxtLink>
      </template>
    </span>
    <span v-else class="contents">
      <template v-for="(lang, index) in LANGS" :key="lang">
        <span v-if="index > 0" aria-hidden="true" class="text-rule">/</span>
        <span :class="[linkClass, locale === lang ? 'text-ink' : 'text-muted']" :lang="lang">
          {{ lang.toUpperCase() }}
        </span>
      </template>
    </span>
  </span>
</template>
