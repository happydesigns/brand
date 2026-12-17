<script setup lang="ts">
import { surfaces } from '../guide-data/colors'
</script>

<template>
  <div class="not-prose @container">
    <div class="grid gap-4 @2xl:grid-cols-2">
      <figure
        v-for="set in surfaces"
        :key="set.mode"
        class="rounded-xl border border-default p-4 text-sm"
        :style="{ backgroundColor: set.page, color: set.ink }"
      >
        <figcaption class="flex items-center gap-2 font-semibold capitalize">
          <UIcon
            :name="set.mode === 'light' ? 'i-lucide-sun' : 'i-lucide-moon'"
            class="size-4"
          />
          {{ set.mode }} mode
        </figcaption>
        <div class="flex justify-between items-center py-3">
          Page <span class="font-mono text-xs">{{ set.page }}</span>
        </div>
        <div
          class="rounded-lg p-3"
          :style="{ backgroundColor: set.section }"
        >
          <div class="flex justify-between items-center mb-3">
            Section <span class="font-mono text-xs">{{ set.section }}</span>
          </div>
          <div
            v-for="key in (['elevated', 'raised'] as const)"
            :key="key"
            class="flex items-center justify-between gap-1 rounded-md p-3 mt-2"
            :style="{ backgroundColor: set[key] }"
          >
            {{ key === 'elevated' ? 'Elevated' : 'Raised' }}
            <span class="font-mono text-xs">{{ set[key] }}</span>
          </div>
        </div>
      </figure>
    </div>
  </div>
</template>
