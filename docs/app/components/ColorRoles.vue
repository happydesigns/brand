<script setup lang="ts">
const guide = useHappydesignsGuide()
const palette = guide.colors.slice(0, 4)
</script>

<template>
  <div class="not-prose @container">
    <div class="grid grid-cols-2 @xl:grid-cols-4 gap-4">
      <div
        v-for="color in palette"
        :key="color.token"
      >
        <div
          class="rounded-md border border-default h-20"
          :style="{ backgroundColor: color.hex }"
        />
        <p class="mt-2 font-semibold text-highlighted">
          {{ color.name }}
        </p>
        <p class="text-xs font-mono text-muted">
          {{ color.hex }}
        </p>
        <p class="mt-2 text-sm text-body">
          {{ color.role }}
        </p>
      </div>
    </div>
  </div>
</template>
