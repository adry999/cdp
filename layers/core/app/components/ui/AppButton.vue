<script setup lang="ts">
type Variant = 'ink' | 'signal' | 'outline'

const props = withDefaults(
  defineProps<{
    variant?: Variant
    href?: string
    type?: 'button' | 'submit'
    disabled?: boolean
    /** On a `bg-inverse` section: the signal hover turns light instead of melting into the dark block. */
    inverted?: boolean
  }>(),
  { variant: 'ink', href: undefined, type: 'button', disabled: false, inverted: false },
)

const base =
  'inline-block cursor-pointer rounded text-[15px] font-medium no-underline transition-colors duration-[120ms] ease-out hover:no-underline disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60'

const variantClass = computed(() => {
  if (props.variant === 'outline') {
    return `${base} border border-ink px-[21px] py-[13px] text-ink hover:border-muted hover:text-ink`
  }
  if (props.variant === 'ink') {
    return `${base} bg-ink px-[22px] py-[14px] text-paper hover:bg-signal hover:text-on-signal`
  }
  const hover = props.inverted ? 'hover:bg-on-inverse hover:text-inverse' : 'hover:bg-ink hover:text-paper'
  return `${base} bg-signal px-[22px] py-[14px] text-on-signal ${hover}`
})

// <script setup> components are closed by default — a parent's template ref
// only gets what's explicitly exposed here, not $el. Only meaningful for the
// button branch; a NuxtLink root is not used as a focus target.
const buttonEl = ref<HTMLButtonElement>()
defineExpose({ focus: () => buttonEl.value?.focus() })
</script>

<template>
  <NuxtLink v-if="href" :to="href" :class="variantClass">
    <slot />
  </NuxtLink>
  <button v-else ref="buttonEl" :type="type" :disabled="disabled" :class="variantClass">
    <slot />
  </button>
</template>
