<script setup lang="ts">
const { selectedDocument } = useGuideTheme()
const { idStudio } = useAppConfig()
const theme = computed(() => (selectedDocument.value ?? idStudio.document).theme)
const light = computed(() => theme.value.cssVariables?.light?.['--ui-radius'])
const dark = computed(() => theme.value.cssVariables?.dark?.['--ui-radius'] ?? light.value)
const entries = computed(() => Object.entries(theme.value.ui ?? {}).filter(([key]) => !['colors', 'icons'].includes(key)))
</script>

<template>
  <section
    aria-label="Configured styles"
    class="not-prose min-w-0 space-y-4"
    data-brand-reference
  >
    <h2 class="text-xl font-semibold text-highlighted">
      {{ theme.label }} · Component settings
    </h2>
    <dl class="grid grid-cols-2 gap-3 rounded-lg border border-default p-4 text-sm">
      <div>
        <dt class="font-medium">
          Corner radius · Light
        </dt>
        <dd>{{ light ?? 'Nuxt UI default' }}</dd>
      </div>
      <div>
        <dt class="font-medium">
          Corner radius · Dark
        </dt>
        <dd>{{ dark ?? 'Nuxt UI default' }}</dd>
      </div>
    </dl>
    <p class="text-sm text-muted">
      Only explicit component overrides are listed. Other settings use Nuxt UI defaults.
    </p>
    <div class="min-w-0 divide-y divide-default">
      <slot v-if="!selectedDocument" />
      <GuideOverride
        v-for="[name, value] in selectedDocument ? entries : []"
        :key="name"
        :name="name"
      >
        <pre class="overflow-x-auto rounded-md bg-muted p-3 text-xs">{{ JSON.stringify(value, null, 2) }}</pre>
      </GuideOverride>
    </div>
  </section>
</template>
