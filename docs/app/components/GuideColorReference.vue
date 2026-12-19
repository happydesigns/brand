<script setup lang="ts">
const { selectedDocument, choices, current } = useGuideTheme()
const { idStudio } = useAppConfig()
const active = computed(() => selectedDocument.value ?? idStudio.document)
const label = computed(() => choices.value.find(choice => choice.key === current.value)?.label)
</script>

<template>
  <div>
    <p
      class="mb-4 text-sm text-muted"
      aria-live="polite"
    >
      Active theme · {{ label }}
    </p>
    <IdBrandReference
      section="colors"
      :document="active"
    />
  </div>
</template>

<style scoped>
/* Place individual brand colors side by side, keeping full ramps on their own row. */
:deep([aria-label="Brand palettes"]) {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.5rem 0.75rem;
}

:deep([aria-label="Brand palettes"] > *) {
  margin-block: 0;
  grid-column: 1 / -1;
}

:deep([aria-label="Brand palettes"] > div:has(li:only-child)) {
  grid-column: auto;
}

:deep([aria-label="Brand palettes"] li:only-child) {
  grid-column: 1 / -1;
}

@media (min-width: 640px) {
  :deep([aria-label="Brand palettes"]) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1280px) {
  :deep([aria-label="Brand palettes"]) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
