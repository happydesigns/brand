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

const installMarkdown = computed(() => `\`\`\`bash [Terminal]
${resolvedSnippets.value.installCommand}
\`\`\``)

const configMarkdown = computed(() => `\`\`\`ts [nuxt.config.ts]
${resolvedSnippets.value.nuxtConfig.replace('extends:', 'css: [\'~/assets/css/main.css\'],\n  extends:')}
\`\`\``)

const stylesMarkdown = computed(() => `\`\`\`css [app/assets/css/main.css]
@import "tailwindcss";
@import "@nuxt/ui";
@import "${resolvedSnippets.value.packageName}/styles.css";
\`\`\``)

const cacheKey = computed(() => [
  'brand-layer-install-steps',
  props.layout ?? 'steps',
  resolvedSnippets.value.packageName,
  resolvedSnippets.value.layer,
  resolvedSnippets.value.packageManager
].join(':'))

const theme = {
  light: 'github-light',
  default: 'github-dark',
  dark: 'github-dark'
}

const { data: parsedSteps } = await useAsyncData(
  cacheKey,
  async () => {
    if (import.meta.client) {
      return null
    }

    const [{ parseMarkdown }, highlighter] = await Promise.all([
      import('#imports').then(module => ({ parseMarkdown: module.parseMarkdown })),
      import('#mdc-highlighter').then(module => module.default as ParseHighlighter)
    ])

    const options = {
      toc: false,
      contentHeading: false,
      highlight: {
        theme,
        highlighter
      }
    } satisfies ParseMarkdownOptions

    const [install, config, styles] = await Promise.all([
      parseMarkdown(installMarkdown.value, options),
      parseMarkdown(configMarkdown.value, options),
      parseMarkdown(stylesMarkdown.value, options)
    ])

    return { install, config, styles }
  }
)
</script>

<template>
  <!-- Keep the initial command readable in SSR; mount tab IDs together after hydration. -->
  <ClientOnly v-if="layout === 'tabs'">
    <UTabs
      default-value="install"
      :items="[
        { label: 'Terminal', value: 'install' },
        { label: 'nuxt.config.ts', value: 'config' },
        { label: 'app/assets/css/main.css', value: 'styles' }
      ]"
      class="[&_pre]:my-0"
    >
      <template #content="{ item }">
        <div>
          <MDCRenderer
            v-if="parsedSteps?.[item.value as 'install' | 'config' | 'styles']?.body"
            :body="parsedSteps[item.value as 'install' | 'config' | 'styles']!.body"
            :data="parsedSteps[item.value as 'install' | 'config' | 'styles']!.data"
            :tag="false"
          />
        </div>
      </template>
    </UTabs>
    <template #fallback>
      <pre class="overflow-x-auto rounded-md border border-default bg-code p-4"><code>{{ resolvedSnippets.installCommand }}</code></pre>
    </template>
  </ClientOnly>
  <ol
    v-else
    class="grid gap-6 [&_.group>div:first-child]:!bg-default [&_.group>pre]:!bg-elevated"
  >
    <li>
      <p class="mb-3 text-sm font-semibold text-highlighted">
        Install the package
      </p>
      <div class="[&>.group]:my-0 [&_pre]:py-2.5">
        <MDCRenderer
          v-if="parsedSteps?.install?.body"
          :body="parsedSteps.install.body"
          :data="parsedSteps.install.data"
          :tag="false"
        />
      </div>
    </li>
    <li>
      <p class="mb-3 text-sm font-semibold text-highlighted">
        Add the layer to your Nuxt config
      </p>
      <div class="[&>.group]:my-0 [&_pre]:py-2.5">
        <MDCRenderer
          v-if="parsedSteps?.config?.body"
          :body="parsedSteps.config.body"
          :data="parsedSteps.config.data"
          :tag="false"
        />
      </div>
    </li>
    <li>
      <p class="mb-3 text-sm font-semibold text-highlighted">
        Import the brand styles after Nuxt UI
      </p>
      <div class="[&>.group]:my-0 [&_pre]:py-2.5">
        <MDCRenderer
          v-if="parsedSteps?.styles?.body"
          :body="parsedSteps.styles.body"
          :data="parsedSteps.styles.data"
          :tag="false"
        />
      </div>
      <p class="mt-3 text-sm text-muted">
        Docus already owns the framework CSS entry. Import only <code>{{ resolvedSnippets.packageName }}/styles.css</code> in <code>app/app.css</code> there.
      </p>
    </li>
  </ol>
</template>
