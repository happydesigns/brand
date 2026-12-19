<script setup lang="ts">
import { iconFamilies as families } from '~/guide-data/examples'
</script>

<template>
  <div class="not-prose divide-y divide-default">
    <div
      v-for="item in families"
      :key="item.title"
      class="flex items-center gap-4 py-4"
    >
      <div class="grid size-12 shrink-0 place-items-center rounded-lg border border-default bg-white dark:bg-elevated">
        <UIcon
          :name="item.icon"
          class="size-6 text-highlighted"
        />
      </div>
      <div class="min-w-0">
        <ULink
          :to="item.url"
          target="_blank"
          rel="noopener noreferrer"
          class="font-semibold text-highlighted hover:underline"
        >{{ item.title }}</ULink>
        <p class="text-sm text-body">
          {{ item.text }}
        </p>
        <code class="break-all text-xs text-muted">{{ item.icon }}</code>
      </div>
    </div>
  </div>
</template>
