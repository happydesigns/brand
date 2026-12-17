<script setup lang="ts">
definePageMeta({ layout: false, header: false, footer: false })
useSeoMeta({ title: 'Brand Studio', description: 'Create, compare and refine a Nuxt UI brand.' })
const route = useRoute()
const router = useRouter()
const color = useColorMode()
const randomizer = () => document.querySelector<HTMLButtonElement>('.studio-toolbar button[aria-label^="Randomize "]')
const integrated = computed(() => route.query.embed === 'true' && route.query.guide === 'true')

function close() {
  window.parent.postMessage({ type: 'guide-close' }, location.origin)
}

function escape(event?: KeyboardEvent) {
  if (event && (event.key !== 'Escape' || event.defaultPrevented)) return
  if (document.querySelector('[role="dialog"], [data-state="open"]')) return
  event?.preventDefault()
  close()
}

function update(event: MessageEvent) {
  if (event.origin !== location.origin) return
  if (event.data?.type === 'id-studio-escape' && event.source && event.source === (document.activeElement as HTMLIFrameElement)?.contentWindow) {
    escape()
    return
  }
  if (event.source !== window.parent) return
  if (event.data?.type === 'guide-randomize') {
    // Use ID's own action so scope, undo and draft creation stay identical.
    randomizer()?.click()
    void nextTick(() => window.parent.postMessage({ type: 'guide-randomized' }, location.origin))
    return
  }
  if (event.data?.type !== 'guide-options') return
  const { mode, view } = event.data
  if (mode !== 'light' && mode !== 'dark' && mode !== 'system') return
  const query = { ...route.query, mode }
  if (typeof view === 'string') Object.assign(query, { view, page: undefined, path: undefined })
  void router.replace({ query })
}

onMounted(() => {
  if (!integrated.value) return
  // Links copied through the editor must also work in a separate tab.
  if (window.parent === window) {
    void router.replace({ query: { ...route.query, embed: undefined, guide: undefined } })
    return
  }
  randomizer()?.setAttribute('aria-keyshortcuts', 'Alt+Shift+R')
  randomizer()?.setAttribute('title', 'Randomize (Alt + Shift + R)')
  watch(() => color.preference, (mode) => {
    window.parent.postMessage({ type: 'guide-mode', mode }, location.origin)
  })
  window.parent.postMessage({ type: 'guide-mounted' }, location.origin)
  window.addEventListener('keydown', escape)
  window.addEventListener('message', update)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', escape)
  window.removeEventListener('message', update)
})
</script>

<template>
  <div :class="{ 'guide-workspace': integrated }">
    <button
      v-if="integrated"
      type="button"
      aria-label="Minimize Brand Studio"
      title="Minimize Brand Studio"
      class="studio-brand cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      @click="close"
    >
      <HDMark
        variant="symbol"
        class="size-8 lg:hidden"
      />
      <HDMark class="hidden h-6 w-auto lg:block" />
    </button>
    <IdBrandStudio>
      <template #host-logo>
        <HDMark
          aria-hidden="true"
          class="studio-product-wordmark h-[22px] w-auto shrink-0 min-[481px]:h-7"
        />
      </template>
    </IdBrandStudio>
    <UButton
      v-if="integrated"
      icon="i-lucide-minimize"
      aria-label="Close Brand Studio"
      aria-keyshortcuts="Alt+Shift+S"
      title="Close Brand Studio (Alt + Shift + S)"
      variant="ghost"
      color="neutral"
      class="studio-close absolute end-3 top-4"
      @click="close"
    />
  </div>
</template>

<style scoped>
.guide-workspace {
  position: relative;
  width: 100%;
  max-width: 1680px;
  margin: auto;
  --studio-gutter: 12px;
  --studio-logo-space: 44px;
}
.studio-brand {
  position: absolute;
  inset-inline-start: var(--studio-gutter);
  top: 16px;
  height: 32px;
  display: flex;
  align-items: center;
}
.guide-workspace :deep(.studio-embedded) {
  padding-inline: var(--studio-gutter);
}
.guide-workspace :deep(.studio-embedded .studio-header) {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 19rem minmax(0, 1fr);
  padding-inline: 0;
  gap: 8px;
}
.guide-workspace :deep(.studio-embedded .studio-scenes) {
  display: contents;
}
.guide-workspace :deep(.studio-scenes > .studio-scene-pill) {
  max-width: none;
}
.guide-workspace :deep(.studio-scenes > [aria-label="Brand selection"]) {
  margin-inline-start: var(--studio-logo-space);
  width: calc(100% - var(--studio-logo-space));
}
.guide-workspace :deep(.studio-project-name)::before {
  content: "";
  flex: none;
  width: 0.875rem;
  height: 0.875rem;
  border-radius: 50%;
  background: var(--ui-primary);
}
.guide-workspace :deep(.studio-embedded .studio-review) {
  grid-area: 1 / 3;
  margin-inline-end: 40px;
}
.guide-workspace :deep(.studio-scenes .template-switcher) {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.guide-workspace :deep(.studio-scenes .studio-scene-trigger) {
  padding-inline: 6px;
}
.guide-workspace :deep(.studio-scenes .templates-trigger) {
  justify-content: center;
}
.guide-workspace :deep(.templates-trigger [data-slot="trailingIcon"]) {
  margin-inline-start: 0;
}
.guide-workspace :deep(.template-switcher .components-label),
.guide-workspace :deep(.studio-scenes .templates-trigger [data-slot="leadingIcon"]) {
  display: inline-block;
}
@media (width >= 64rem) {
  .guide-workspace :deep(.studio-scenes > [aria-label="Brand selection"]) {
    grid-area: 1 / 3;
    justify-self: end;
    width: fit-content;
    max-width: calc(100% - 7.5rem);
    margin-inline: 0 7.5rem;
  }
  .guide-workspace :deep(.studio-scenes .template-switcher) {
    grid-area: 1 / 2;
  }
}
@media (width < 50rem) {
  .guide-workspace :deep(.studio-embedded .studio-header) {
    grid-template-columns: minmax(0, 1fr) auto 32px;
    padding: 8px 0;
  }
  .guide-workspace :deep(.studio-embedded .studio-review) {
    grid-area: 1 / 2;
    margin-inline-end: 0;
  }
  .guide-workspace :deep(.studio-scenes .template-switcher) {
    grid-area: 2 / 1 / 3 / -1;
    justify-self: center;
  }
  .guide-workspace > .studio-close,
  .studio-brand {
    top: 12px;
  }
}
@media (width < 40rem) {
  .guide-workspace {
    --studio-gutter: 1rem;
    --studio-logo-space: 40px;
  }
  .guide-workspace > .studio-close {
    inset-inline-end: var(--studio-gutter);
  }
  .guide-workspace :deep(.studio-scenes .studio-scene-trigger) {
    gap: 4px;
    padding-inline: 4px;
  }
}
@media (width < 22rem) {
  .guide-workspace :deep(.studio-toolbar) {
    gap: 4px;
    padding-inline: 4px;
  }
  .guide-workspace :deep(.studio-dock-settings) {
    gap: 0;
  }
}
</style>
