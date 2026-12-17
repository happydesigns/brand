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
      class="absolute end-3 top-4"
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
}
.guide-workspace :deep(.studio-embedded .studio-header) {
  padding-inline-end: 40px;
  flex-wrap: nowrap;
}
.guide-workspace :deep(.studio-embedded .studio-scenes) {
  flex: 1 1 auto;
}
@media (width <= 700px) {
  .guide-workspace :deep(.studio-embedded .studio-header) {
    min-height: 56px;
  }
  .guide-workspace :deep(.studio-embedded .studio-scenes) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
  }
  .guide-workspace :deep(.studio-embedded .studio-scene-trigger) {
    padding-inline: 4px;
  }
  .guide-workspace > button {
    top: 12px;
    inset-inline-end: 8px;
  }
}
@media (width < 40rem) {
  .guide-workspace :deep(.studio-embedded) {
    padding-inline: 1rem;
  }
  .guide-workspace > button {
    inset-inline-end: 1rem;
  }
}
@media (width < 32rem) {
  /* Give template navigation its own row alongside the canvas. */
  .guide-workspace :deep(.studio-embedded .studio-header) {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto 32px;
    padding: 8px 0;
  }
  .guide-workspace :deep(.studio-embedded .studio-scenes) {
    display: contents;
  }
  .guide-workspace :deep(.studio-scenes > .studio-scene-pill) {
    max-width: none;
  }
  .guide-workspace :deep(.studio-scenes .template-switcher) {
    grid-area: 2 / 1 / 3 / -1;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .guide-workspace :deep(.template-switcher .components-label) {
    display: inline;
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
@media (width < 32rem), (701px <= width < 1100px) {
  .guide-workspace :deep(.studio-scenes .templates-trigger [data-slot="leadingIcon"]) {
    display: inline-block;
  }
}
</style>
