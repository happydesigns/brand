<script setup lang="ts">
import { studioTemplates } from '#guide-templates'

defineProps<{ title: string }>()
const { idStudio } = useAppConfig()
const { selectedDocument } = useGuideTheme()
const documentTheme = computed(() => selectedDocument.value ?? idStudio.document)
const color = useColorMode()
const mode = computed(() => color.value === 'dark' ? 'dark' : 'light')
const studio = useStudioLink()
const scene = useState('guide-scene', () => 'components')
const warm = useState('guide-studio-warm', () => false)
const templates = studioTemplates(idStudio.templates)
const selected = computed(() => templates.find(template => template.id === scene.value))
const toolbar = ref<HTMLElement>()
const opening = useState('guide-open-gallery', () => false)
const gallery = ref<HTMLElement>()
const reserve = ref(0)
watch(opening, (value) => {
  if (value) reserve.value = gallery.value?.offsetHeight ?? 0
}, { flush: 'sync' })

onMounted(() => {
  // Prepare one real workspace on idle near the gallery. The stacked
  // chapter cards put it much further below the fold on a phone.
  if (!toolbar.value || warm.value || !('IntersectionObserver' in window)) return
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean, effectiveType?: string } }).connection
  if (connection?.saveData || connection?.effectiveType?.includes('2g')) return
  let near = false
  let idle = false
  function prepare() {
    if (!idle || !near || document.hidden) return
    warm.value = true
    stop()
  }
  const observer = new IntersectionObserver(([entry]) => {
    near = !!entry?.isIntersecting
    prepare()
  }, { rootMargin: '0px 0px 1280px' })
  function stop() {
    observer.disconnect()
    document.removeEventListener('visibilitychange', prepare)
    near = false
  }
  observer.observe(toolbar.value)
  document.addEventListener('visibilitychange', prepare)
  onNuxtReady(() => {
    idle = true
    prepare()
  })
  onBeforeUnmount(stop)
})
</script>

<template>
  <div class="min-w-0 w-full">
    <section
      class="showcase-shell"
      :aria-label="title"
      data-studio-showcase
    >
      <div
        ref="toolbar"
        class="showcase-toolbar mb-6 flex items-center gap-2 sm:mb-8 sm:gap-6"
      >
        <GuideThemePicker />
        <IdStudioTemplatePicker
          v-model="scene"
          :templates="templates"
          :document="documentTheme"
          :mode="mode"
          showcase
          class="showcase-picker rounded-md p-0.5 [&_.studio-scene-trigger]:rounded-sm [&_.studio-scene-trigger]:text-muted"
        />
        <USeparator
          class="min-w-0 flex-1 max-[26rem]:hidden"
          :ui="{ border: 'border-(--guide-workbench-border)' }"
        />
        <UButton
          :to="studio"
          color="neutral"
          variant="soft"
          icon="i-lucide-maximize"
          aria-label="Open Brand Studio"
          aria-haspopup="dialog"
          aria-keyshortcuts="Alt+Shift+S"
          title="Open Brand Studio (Alt + Shift + S)"
          class="ms-auto shrink-0 max-lg:size-8 max-lg:justify-center max-lg:p-0"
          @pointerenter="warm = true"
          @focus="warm = true"
        >
          <span class="max-lg:hidden">Open Brand Studio</span>
        </UButton>
      </div>
      <div :style="opening ? { height: reserve + 'px' } : undefined">
        <Teleport
          to="#guide-opening"
          :disabled="!opening"
        >
          <div
            v-show="!selected"
            ref="gallery"
            class="rounded-xl border border-(--guide-workbench-border) p-4 sm:p-6"
            data-showcase-components
          >
            <IdStudioComponents
              state="default"
              embedded
            />
          </div>
        </Teleport>
      </div>
      <IdStudioTemplatePreview
        v-if="selected"
        :key="selected.id"
        :template="selected"
        :document="documentTheme"
        :mode="mode"
      />
    </section>
  </div>
</template>
