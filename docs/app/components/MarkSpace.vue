<script setup lang="ts">
// Width of the original coral path within each SVG viewBox.
const marks = [
  { label: 'Symbol', unit: 'width', size: 48, dot: 47.1635 - 37.8926, base: 64, file: 'symbol' },
  { label: 'Wordmark', unit: 'height', size: 24, dot: 336.825 - 328.713, base: 58, file: 'wordmark' }
]
const selected = ref(0)
const mark = computed(() => marks[selected.value]!)
const size = ref(48)
const minimum = computed(() => Math.ceil((size.value || 0) * 2 * mark.value.dot / mark.value.base))
const inset = computed(() => Math.ceil(minimum.value / 4) * 4)
watch(mark, (item) => {
  size.value = item.size
})
</script>

<template>
  <div class="not-prose mb-6 grid gap-6 rounded-lg border border-default bg-white p-5 dark:bg-elevated lg:grid-cols-2">
    <div class="flex min-w-0 flex-col items-center justify-center gap-3 rounded-lg bg-muted p-4">
      <span class="text-center text-xs text-muted">2 × dot width</span>
      <div
        class="border border-dashed border-accented"
        :style="{ padding: mark.file === 'symbol' ? '28px' : '12px' }"
      >
        <img
          :src="'/logos/happydesigns-'+mark.file+'.svg'"
          :width="mark.file === 'symbol' ? 64 : 338"
          :height="mark.file === 'symbol' ? 64 : 58"
          loading="lazy"
          :alt="mark.label"
          :class="mark.file === 'symbol' ? 'size-24' : 'w-36 aspect-[338/58] dark:hidden'"
        >
        <img
          v-if="mark.file==='wordmark'"
          src="/logos/happydesigns-wordmark-inverse.svg"
          width="338"
          height="58"
          loading="lazy"
          alt="Wordmark"
          class="hidden w-36 aspect-[338/58] dark:block"
        >
      </div>
    </div>
    <div class="flex min-w-0 flex-col gap-4">
      <UFormField label="Mark">
        <USelect
          v-model="selected"
          class="w-full"
          :items="marks.map((m, i) => ({ label: m.label, value: i }))"
        />
      </UFormField>
      <UFormField :label="mark.label + ' ' + mark.unit + ' (px)'">
        <UInputNumber
          v-model="size"
          class="w-full"
          :min="1"
          :max="4096"
        />
      </UFormField>
      <p
        v-if="size > 0"
        class="mt-2 text-sm text-body"
        role="status"
      >
        <strong class="block text-xl text-highlighted">{{ inset }} px per side</strong>
        {{ minimum }} px minimum, rounded up to a 4 px grid.
      </p>
    </div>
  </div>
  <p>Keep at least two dot widths clear on each side. In Figma, apply the suggested value as Auto Layout padding. In CSS, set it as padding on the wrapper. Measure from the edge of the SVG.</p>
  <p>For a large feature, leave three or four dot widths when space allows. Preserve the built-in spacing in a combined logo.</p>
</template>
