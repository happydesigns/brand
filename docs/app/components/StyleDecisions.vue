<script setup lang="ts">
import { decisions } from '~/guide-data/examples'
</script>

<template>
  <div class="not-prose divide-y divide-default">
    <div
      v-for="row in decisions"
      :key="row.title"
      class="flex items-start gap-4 py-4"
    >
      <UIcon
        :name="row.icon"
        class="mt-1 size-5 shrink-0 text-highlighted"
      />
      <div>
        <p class="font-semibold text-highlighted">
          {{ row.title }}
        </p>
        <p class="mt-1 text-body">
          {{ row.text }}
        </p>
      </div>
    </div>
  </div>
</template>
