<script setup lang="ts">
import wordmark from '../../assets/logos/happydesigns-wordmark.svg?raw'
import symbol from '../../assets/logos/happydesigns-symbol.svg?raw'
import reduced from '../../assets/logos/happydesigns-symbol-reduced.svg?raw'
import lockup from '../../assets/logos/happydesigns-lockup.svg?raw'
import signature from '../../assets/logos/happydesigns-signature.svg?raw'

const marks = { wordmark, symbol, 'symbol-reduced': reduced, lockup, signature }
const props = withDefaults(defineProps<{
  variant?: keyof typeof marks
  mode?: 'auto' | 'light' | 'dark'
}>(), { variant: 'wordmark', mode: 'auto' })

// Only bundled artwork enters the SVG. Keep clip references local to each instance.
const id = useId()
const artwork = computed(() => {
  const svg = marks[props.variant]
  const viewBox = svg.match(/viewBox="([^"]+)"/)![1]!
  const [, , width, height] = viewBox.split(' ')
  const content = svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>')).replaceAll('clip0_', id + '-clip-')
  return { viewBox, width, height, content }
})
</script>

<template>
  <!-- eslint-disable vue/no-v-html -->
  <svg
    :data-hd-mark="variant"
    :data-mode="mode"
    :viewBox="artwork.viewBox"
    :width="artwork.width"
    :height="artwork.height"
    role="img"
    aria-label="happydesigns"
    fill="none"
    v-html="artwork.content"
  />
</template>

<style scoped>
svg {
  --hd-mark-ink: var(--guide-ink, var(--color-graphite));
  --hd-mark-letter: var(--hd-mark-ink);
  --hd-mark-tint: var(--guide-tint, var(--color-peach-200));
  --hd-mark-accent: var(--guide-accent, var(--hd-signature));
}

svg[data-mode="dark"]:not([data-hd-mark="symbol"]),
.dark svg[data-mode="auto"]:not([data-hd-mark="symbol"]) {
  --hd-mark-letter: var(--guide-paper, var(--color-warm-white));
  --hd-mark-accent: var(--guide-on-ink, var(--hd-signature));
}
</style>
