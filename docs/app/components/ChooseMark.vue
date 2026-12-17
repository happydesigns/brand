<script setup lang="ts">
import { placements as items } from '~/guide-data/examples'

// Keep the server response limited to the first pair. Once the guide is
// interactive, Nuxt's idle callback retains only these four preview panels.
const keepPreviews = ref(false)
onNuxtReady(() => {
  keepPreviews.value = true
})

function path(file: string, dark = false) {
  return '/logos/happydesigns-' + file + (dark && file !== 'symbol' ? '-inverse' : '') + '.svg'
}
</script>

<template>
  <UTabs
    :items="items"
    :unmount-on-hide="!keepPreviews"
    variant="link"
    color="neutral"
    class="not-prose text-highlighted"
    :ui="{ trigger: 'px-2 sm:px-4' }"
  >
    <template #content="{ item }">
      <div class="grid grid-cols-2 gap-3 mt-4">
        <figure
          v-for="dark in [false, true]"
          :key="String(dark)"
        >
          <div
            class="flex items-center justify-center rounded-md aspect-[1.65] border border-default"
            :style="{ background: dark ? '#242423' : '#FFFFFF' }"
          >
            <img
              :src="path(item.file, dark)"
              :fetchpriority="item.file === 'wordmark' ? 'auto' : 'low'"
              :width="item.width"
              :height="item.height"
              class="min-h-0 min-w-0"
              :alt="item.title"
              :style="{ width: item.dimension, aspectRatio: item.width + '/' + item.height }"
            >
          </div>
          <figcaption class="mt-2 text-sm text-muted">
            {{ dark ? 'Dark' : 'Light' }} background
          </figcaption>
        </figure>
      </div>
      <div class="mt-6 flex items-center justify-between gap-3 flex-wrap">
        <h2 class="text-2xl font-semibold">
          {{ item.title }}
        </h2>
        <div class="flex flex-wrap gap-2">
          <UButton
            :to="path(item.file)"
            download
            external
            color="neutral"
            icon="i-lucide-download"
          >
            {{ item.file === 'symbol' ? 'Download SVG' : 'Light SVG' }}
          </UButton>
          <UButton
            v-if="item.file!=='symbol'"
            :to="path(item.file, true)"
            download
            external
            color="neutral"
            variant="outline"
            icon="i-lucide-download"
          >
            Dark SVG
          </UButton>
        </div>
      </div>
      <p class="mt-3 text-body leading-7">
        {{ item.reason }}
      </p>
    </template>
  </UTabs>
</template>
