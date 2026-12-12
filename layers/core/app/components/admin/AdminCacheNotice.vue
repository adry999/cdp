<script setup lang="ts">
// Shown after an admin write whose cache purge failed (useRevalidatePublicCache): one domain still
// serves the old page until the retry succeeds. The topbar turns its 1px bar signal at the same time.
const stale = usePublicCacheStale()
const revalidatePublicCache = useRevalidatePublicCache()
const retrying = ref(false)

async function retry() {
  retrying.value = true
  await revalidatePublicCache()
  retrying.value = false
}
</script>

<template>
  <p v-if="stale" role="alert" class="m-0 flex flex-wrap items-center gap-x-4 gap-y-1 eyebrow text-signal-text">
    <span>Modificarea s-a salvat, dar cache-ul site-ului nu s-a golit pe unul dintre domenii: acolo se vede încă versiunea veche.</span>
    <button type="button" class="tap-text cursor-pointer text-ink underline hover:text-signal-text" :disabled="retrying" @click="retry">
      {{ retrying ? 'Se reîncearcă…' : 'Reîncearcă' }}
    </button>
  </p>
</template>
