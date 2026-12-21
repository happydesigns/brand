<script setup lang="ts">
defineProps<{ name: string }>()
</script>

<template>
  <details class="min-w-0">
    <summary class="cursor-pointer rounded-sm py-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-primary">
      {{ name }}
    </summary>
    <div class="min-w-0 [&>div]:mt-0 [&_pre]:whitespace-pre-wrap [&_pre]:wrap-anywhere">
      <slot />
    </div>
  </details>
</template>
