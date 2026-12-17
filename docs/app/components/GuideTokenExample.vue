<script setup lang="ts">
const { selectedDocument } = useGuideTheme()
const { idStudio } = useAppConfig()
const theme = computed(() => (selectedDocument.value ?? idStudio.document).theme)
</script>

<template>
  <div class="not-prose flex flex-wrap items-center gap-4 rounded-lg border border-default p-5">
    <div
      class="size-12 rounded-md bg-primary"
      aria-hidden="true"
    />
    <div class="min-w-0">
      <p class="font-medium text-highlighted wrap-anywhere">
        {{ theme.label }}
      </p>
      <p class="font-mono text-sm text-muted wrap-anywhere">
        {{ theme.ui?.colors?.primary }} → --ui-primary → bg-primary
      </p>
    </div>
  </div>
</template>
