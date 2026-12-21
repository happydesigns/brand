<script setup lang="ts">
import { feedback } from '../guide-data/colors'

const surfaces = useGuideSurfaces()
const { selectedDocument, choices, current } = useGuideTheme()
const { idStudio } = useAppConfig()
const label = computed(() => choices.value.find(choice => choice.key === current.value)?.label)
const samples = computed(() => {
  const { theme, brand } = selectedDocument.value ?? idStudio.document
  return feedback.map((item) => {
    const name = theme.ui?.colors?.[item.role] ?? item.role
    const scale = brand.colors[name]
    const rows = surfaces.value.map((surface) => {
      const token = '--ui-' + item.role
      const value = theme.cssVariables?.[surface.mode]?.[token]
      const shade = value?.match(/-(\d+)\)$/)?.[1] ?? (surface.mode === 'light' ? '500' : '400')
      const color = value?.startsWith('#') ? value : typeof scale === 'string' ? scale : scale?.[Number(shade)]
      return { ...surface, shade, color, paint: color ?? 'var(--ui-color-' + item.role + '-' + shade + ')' }
    })
    return { ...item, name, rows }
  })
})
</script>

<template>
  <div
    class="not-prose @container"
    data-semantic-colors
  >
    <p
      class="mb-4 text-sm text-muted"
      aria-live="polite"
    >
      Active theme · {{ label }}
    </p>
    <div class="grid gap-4 @2xl:grid-cols-2">
      <div
        v-for="sample in samples"
        :key="sample.role"
        class="min-w-0"
      >
        <p class="mb-2 flex items-baseline justify-between gap-2 capitalize">
          <strong class="font-semibold text-highlighted">{{ sample.role }}</strong>
          <span class="truncate text-sm text-muted">{{ sample.name }}</span>
        </p>
        <div class="overflow-hidden rounded-lg border border-default">
          <div
            v-for="row in sample.rows"
            :key="row.mode"
            class="flex flex-wrap items-center gap-2 p-3 text-sm font-medium"
            :style="{ backgroundColor: row.page, color: row.ink }"
          >
            <span class="inline-flex items-center gap-2">
              <UIcon
                :name="sample.icon"
                class="size-4 shrink-0"
                :style="{ color: row.paint }"
              />
              {{ sample.example }}
            </span>
            <span class="ms-auto font-mono text-xs">
              <span class="sr-only">{{ row.mode }} mode </span>
              {{ row.shade }} · {{ row.color ?? sample.name }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
