<script setup lang="ts">
import { typeExamples as examples } from '~/guide-data/examples'

const { guideSurfaces } = useAppConfig()
</script>

<template>
  <div class="not-prose @container">
    <div class="grid gap-4 @2xl:grid-cols-2">
      <section
        v-for="item in examples"
        :key="item.label"
        class="rounded-lg border border-default p-5"
        :class="guideSurfaces.paper"
      >
        <HDSectionLabel>{{ item.label }}</HDSectionLabel>
        <p
          class="mt-4 text-pretty text-highlighted"
          :class="item.title"
        >
          Studio notes<span class="text-(--guide-dot)">.</span>
        </p>
        <p class="mt-3 text-base/6 text-muted">
          {{ item.hint }}
        </p>
      </section>
    </div>
  </div>
</template>
