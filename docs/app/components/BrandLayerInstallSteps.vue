<script setup lang="ts">
import {
  createLayerInstallSnippets,
  type LayerInstallSnippets
} from '@happydesigns/id'

const props = defineProps<{
  snippets?: LayerInstallSnippets
  layout?: 'steps' | 'tabs'
}>()

const defaultSnippets = createLayerInstallSnippets({
  packageName: '@happydesigns/brand'
})

const resolvedSnippets = computed(() => props.snippets ?? defaultSnippets)

type ParseMarkdownOptions = NonNullable<Parameters<typeof parseMarkdown>[1]>
type ParseHighlightOptions = Exclude<NonNullable<ParseMarkdownOptions['highlight']>, false>
type ParseHighlighter = NonNullable<ParseHighlightOptions['highlighter']>

const snippets = computed(() => {
  const { installCommand, nuxtConfig, packageName } = resolvedSnippets.value
  return [
    {
      title: 'Install the package',
      label: 'Terminal',
      language: 'bash',
      code: installCommand
    },
    {
      title: 'Add the layer to your Nuxt config',
      label: 'nuxt.config.ts',
      language: 'ts',
      code: nuxtConfig.replace('extends:', 'css: [\'~/assets/css/main.css\'],\n  extends:')
    },
    {
      title: 'Import the brand styles after Nuxt UI',
      label: 'app/assets/css/main.css',
      language: 'css',
      code: `@import "tailwindcss";
@import "@nuxt/ui";
@import "${packageName}/styles.css";`
    }
  ].map(({ title, label, language, code }) => {
    // The group owns the tab label. Standalone steps keep the filename in ProsePre.
    const filename = props.layout === 'tabs' ? '' : ` [${label}]`
    return { title, label, markdown: ['```' + language + filename, code, '```'].join('\n') }
  })
})

const parserOptions = {
  highlight: {
    theme: {
      light: 'material-theme-lighter',
      default: 'material-theme',
      dark: 'material-theme-palenight'
    },
    highlighter: import.meta.server
      ? (await import('#mdc-highlighter')).default as ParseHighlighter
      : undefined
  }
} satisfies ParseMarkdownOptions

// Chromium may leave a partly visible tab clipped when moving with the arrow keys.
function revealTab(event: FocusEvent) {
  const tab = event.target
  if (tab instanceof HTMLElement && tab.matches('[role="tab"]')) {
    tab.scrollIntoView({ block: 'nearest', inline: 'center' })
  }
}
</script>

<template>
  <!-- A single wrapper owns each Reka panel ID. ProsePre forwards attributes to both its root and pre. -->
  <ProseCodeGroup
    v-if="layout === 'tabs'"
    class="@container my-0"
    :ui="{
      list: '@max-lg:me-12',
      trigger: '@max-[16rem]:px-1 @max-[16rem]:text-xs',
      triggerIcon: '@max-[16rem]:hidden'
    }"
    @focusin="revealTab"
  >
    <div
      v-for="snippet in snippets"
      :key="snippet.label"
      :label="snippet.label"
      class="[&>.group]:my-0 [&>.group]:static [&_pre]:rounded-t-none @max-[14rem]:[&_pre]:px-2"
    >
      <MDC
        :value="snippet.markdown"
        :parser-options="parserOptions"
        :tag="false"
      />
    </div>
  </ProseCodeGroup>
  <ProseSteps
    v-else
    level="2"
    class="min-w-0"
  >
    <template
      v-for="snippet in snippets"
      :key="snippet.label"
    >
      <h2 class="mt-8 mb-4 text-xl font-semibold text-highlighted">
        {{ snippet.title }}
      </h2>
      <MDC
        :value="snippet.markdown"
        :parser-options="parserOptions"
        :tag="false"
      />
    </template>
    <p class="mt-4 text-sm leading-6 text-muted">
      Using Docus? It already imports the framework CSS. Add only <code class="break-words">{{ resolvedSnippets.packageName }}/styles.css</code> in <code>app/app.css</code>.
    </p>
  </ProseSteps>
</template>
