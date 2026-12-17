<script setup lang="ts">
const props = withDefaults(defineProps<{
  /**
   * wordmark  - typographic name only (default for headers and navigation)
   * symbol    - full symbol mark (favicon, app icon, square contexts)
   * lockup    - full symbol + wordmark (introductions and teaching moments)
   * signature - vertical lockup for footers and brand-owned sections
   */
  variant?: 'wordmark' | 'symbol' | 'lockup' | 'signature'
  /**
   * auto  - follows system dark/light mode
   * light - forces light-surface variant
   * dark  - forces inverse variant for dark surfaces
   */
  mode?: 'auto' | 'light' | 'dark'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  as?: string
}>(), {
  variant: 'wordmark',
  mode: 'auto',
  size: 'md',
  as: 'div'
})

const heightClass = computed(() => ({
  sm: 'h-5 w-auto',
  md: 'h-7 w-auto',
  lg: 'h-11 w-auto',
  xl: 'h-16 w-auto'
})[props.size])

const symbolSizeClass = computed(() => ({
  sm: 'size-5',
  md: 'size-7',
  lg: 'size-11',
  xl: 'size-24'
})[props.size])

const sizeClass = computed(() =>
  props.variant === 'symbol' ? symbolSizeClass.value : heightClass.value
)
</script>

<template>
  <component
    :is="as"
    class="inline-flex items-center"
    role="img"
    aria-label="happydesigns"
  >
    <HDMark
      :variant="variant"
      :mode="mode"
      :class="sizeClass"
      aria-hidden="true"
    />
  </component>
</template>
