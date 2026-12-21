<script setup lang="ts">
import { voiceExamples as examples } from '~/guide-data/examples'

const { guideSurfaces } = useAppConfig()
</script>

<template>
  <div
    class="not-prose grid divide-y divide-default rounded-lg border border-default sm:grid-cols-2 sm:divide-x sm:divide-y-0"
    :class="guideSurfaces.paper"
  >
    <section
      v-for="example in examples"
      :key="example.label"
      class="p-5 sm:p-6"
    >
      <p class="text-xs font-semibold uppercase tracking-widest text-muted">
        {{ example.label }}
      </p>
      <p class="mt-6 text-2xl font-semibold leading-tight text-highlighted">
        {{ example.message }}
      </p>
      <p class="mt-3 text-body">
        {{ example.action }}
      </p>
    </section>
  </div>
  <p class="mt-4">
    In this upload example, the second message names the problem and gives a limit the reader can act on.
  </p>
</template>
