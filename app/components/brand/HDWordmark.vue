<script setup lang="ts">
const props = withDefaults(defineProps<{
  size?: 'sm' | 'md' | 'lg'
  mode?: 'auto' | 'light' | 'dark' | 'mono'
}>(), {
  size: 'md',
  mode: 'auto'
})

const sizeClass = computed(() => ({
  sm: 'h-5 w-auto',
  md: 'h-7 w-auto',
  lg: 'h-11 w-auto'
})[props.size])
</script>

<template>
  <span
    class="inline-flex items-center"
    role="img"
    aria-label="happydesigns"
  >
    <HDMark
      :mode="mode === 'mono' ? 'light' : mode"
      aria-hidden="true"
      :class="sizeClass"
    />
  </span>
</template>
