<script setup lang="ts">
// Keep the editor's draft theme, styles and local mode inside ID's embed.
// Keeping that frame mounted also preserves its editor state on return.
const route = useRoute()
const router = useRouter()
const color = useColorMode()
const mode = computed(() => color.preference === 'system' ? 'system' : color.value === 'dark' ? 'dark' : 'light')
const studio = useStudioLink()
const toast = useToast()
const rolling = ref(false)
const active = computed(() => route.query.studio === 'true')
const scene = useState('guide-scene', () => 'components')
const warm = useState('guide-studio-warm', () => false)
const shell = ref<HTMLDialogElement>()
const frame = ref<HTMLIFrameElement>()
const src = ref('')
const mounted = ref(false)
const failed = ref(false)
const opening = useState('guide-open-gallery', () => false)
const { current, choose, request, refresh, original, controls, setControls } = useGuideThemeSync()

function closeControls() {
  setControls('closed')
  const picker = document.querySelector<HTMLElement>('#action [aria-label^="Choose theme"]')
  const bounds = picker?.getBoundingClientRect()
  if (bounds && bounds.bottom > 0 && bounds.top < window.innerHeight) picker?.focus({ preventScroll: true })
}

let painted = false
let pendingPaint = 0
let handoff: ReturnType<typeof setTimeout>

function finishOpening() {
  clearTimeout(handoff)
  opening.value = false
}

function checkPaint() {
  const draft = frame.value?.contentDocument?.querySelector<HTMLIFrameElement>('iframe[title="Draft brand preview"]')
  const tile = frame.value?.contentDocument?.querySelector('[data-studio-gallery] [data-example]')
    ?? draft?.contentDocument?.querySelector('[data-example]')
  if (scene.value !== 'components' || tile?.getBoundingClientRect().height || !active.value || !opening.value) {
    painted = true
    if (opening.value) pendingPaint = requestAnimationFrame(finishOpening)
    return
  }
  pendingPaint = requestAnimationFrame(checkPaint)
}
const attempt = ref(0)
let timer: ReturnType<typeof setTimeout>
let trigger: HTMLElement | null
let scroll = 0

function start() {
  clearTimeout(timer)
  cancelAnimationFrame(pendingPaint)
  painted = false
  failed.value = false
  mounted.value = false
  src.value = '/studio?' + new URLSearchParams({
    embed: 'true', browse: 'true', mode: mode.value, view: scene.value, guide: 'true'
  })
  attempt.value++
  timer = setTimeout(fail, 12000)
}

function fail() {
  clearTimeout(timer)
  if (mounted.value) return
  if (rolling.value) {
    rolling.value = false
    toast.add({ title: 'Could not load the randomizer. Try again.', color: 'warning' })
  }
  failed.value = true
  finishOpening()
  shell.value?.close()
}

// Browsers also emit load for a failed iframe or an authentication page.
// A valid app may still be hydrating, so give it time to send guide-mounted.
function checkDocument() {
  if (mounted.value) return
  const doc = frame.value?.contentDocument
  if (doc?.URL !== 'about:blank' && !doc?.querySelector('#__nuxt')) fail()
}

function close() {
  if (history.state?.guideStudio) router.back()
  else void router.replace({ query: { ...route.query, studio: undefined } })
}

function show() {
  if (!active.value) return
  if (opening.value || mounted.value) {
    if (!shell.value?.open) shell.value?.showModal()
    if (mounted.value) frame.value?.focus({ preventScroll: true })
  }
}

function receive(event: MessageEvent) {
  if (event.origin !== location.origin || event.source !== frame.value?.contentWindow) return
  if (event.data?.type === 'id-studio-embed-ready') {
    cancelAnimationFrame(pendingPaint)
    pendingPaint = requestAnimationFrame(checkPaint)
  }
  if (event.data?.type === 'guide-mounted') {
    // The user may have picked a template while the iframe was booting.
    const initial = new URLSearchParams(src.value.split('?')[1])
    if (scene.value !== initial.get('view') || mode.value !== initial.get('mode')) update(scene.value)
    // The editor is interactive now. Its nested preview has its own
    // loading state and retry, and can paint once the dialog is visible.
    clearTimeout(timer)
    mounted.value = true
    if (pendingTheme) selectTheme(pendingTheme)
    if (rolling.value) roll()
    failed.value = false
    // Leave the native preview retry accessible if its document fails.
    if (opening.value) handoff = setTimeout(finishOpening, 4500)
    show()
  }
  if (event.data?.type === 'guide-mode' && active.value) {
    const value = event.data.mode
    if (value === 'system' || value === 'dark' || value === 'light') color.preference = value
  }
  if (event.data?.type === 'guide-randomized') {
    rolling.value = false
    if (!active.value) refresh()
  }
  if (event.data?.type === 'guide-close' && active.value) close()
}

let pendingTheme = ''
function selectTheme(key: string) {
  if (!mounted.value) {
    pendingTheme = key
    return
  }
  pendingTheme = ''
  frame.value?.contentWindow?.postMessage({ type: 'guide-theme', key }, location.origin)
}
watch(request, (value) => {
  if (value) selectTheme(value.key)
})

function update(view?: string) {
  frame.value?.contentWindow?.postMessage({ type: 'guide-options', view, mode: mode.value }, location.origin)
}

function roll() {
  rolling.value = true
  if (mounted.value) {
    frame.value?.contentWindow?.postMessage({ type: 'guide-randomize' }, location.origin)
  } else if (!src.value || failed.value) {
    start()
  }
}

function shortcut(key: string) {
  if (key === 'KeyS') {
    if (active.value) close()
    else void router.push(studio.value)
  } else if (key === 'Digit0') {
    rolling.value = false
    if (current.value !== original) choose(original)
    else if (mounted.value) selectTheme(original)
  } else if (!rolling.value) {
    roll()
  }
}

useGuideShortcuts(frame, mounted, shortcut)

function cancelPending(event: KeyboardEvent) {
  if (!shell.value?.open && event.key === 'Escape' && active.value && !mounted.value && !event.defaultPrevented) close()
}

onMounted(() => {
  if (route.query.idPreview !== undefined) return
  window.addEventListener('message', receive)
  window.addEventListener('keydown', cancelPending)
  watch(warm, (value) => {
    if (value && !src.value) start()
  }, { immediate: true })
  watch(scene, (value) => {
    painted = false
    update(value)
  })
  watch(mode, () => {
    if (!active.value) update()
  })
  watch(active, (value, previous) => {
    if (value) {
      trigger = document.activeElement as HTMLElement | null
      scroll = window.scrollY
      if (!src.value || failed.value) start()
      // Keep the existing gallery in view while the isolated draft starts.
      opening.value = !painted && scene.value === 'components' && !!document.querySelector('#action [data-showcase-components]')
      show()
    } else {
      finishOpening()
      shell.value?.close()
      if (previous && mounted.value) refresh()
      trigger?.focus({ preventScroll: true })
      window.scrollTo({ top: scroll, behavior: 'instant' })
    }
  }, { immediate: true })
})

onBeforeUnmount(() => {
  clearTimeout(timer)
  cancelAnimationFrame(pendingPaint)
  finishOpening()
  window.removeEventListener('message', receive)
  window.removeEventListener('keydown', cancelPending)
  shell.value?.close()
})
</script>

<template>
  <span
    v-if="rolling && !active && !mounted"
    role="status"
    class="fixed bottom-16 inset-x-0 z-40 mx-auto w-fit rounded-md bg-elevated px-3 py-2 text-sm text-highlighted shadow-sm"
  >Loading randomizer…</span>
  <dialog
    ref="shell"
    aria-label="Brand Studio"
    class="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-default p-0"
    @cancel.prevent="close"
  >
    <iframe
      v-if="src"
      :key="attempt"
      ref="frame"
      :src="src"
      title="Brand Studio workspace"
      class="block size-full border-0"
      @load="checkDocument"
      @error="fail"
    />
    <div
      v-show="opening"
      class="guide-showcase absolute inset-0 overflow-hidden bg-default px-2 sm:px-3"
    >
      <div class="flex h-16 items-center justify-between gap-3">
        <span
          role="status"
          class="flex items-center gap-2 text-sm text-muted"
        >
          <UIcon
            name="i-lucide-loader-circle"
            class="size-4 motion-safe:animate-spin"
          />
          Opening Brand Studio…
        </span>
        <UButton
          aria-label="Cancel"
          color="neutral"
          variant="ghost"
          icon="i-lucide-minimize"
          @click="close"
        />
      </div>
      <div
        id="guide-opening"
        inert
      />
    </div>
  </dialog>
  <div
    v-if="controls === 'open' && !active"
    class="fixed inset-x-0 bottom-(--guide-controls-bottom) z-40 mx-auto flex w-fit max-w-[calc(100%-1rem)] items-center gap-1 rounded-lg border border-default bg-default p-1 shadow-lg"
    aria-label="Guide theme"
    role="group"
  >
    <GuideThemePicker floating />
    <UButton
      class="w-26 shrink-0 justify-center"
      color="neutral"
      variant="soft"
      icon="i-lucide-rotate-ccw"
      aria-label="Restore original theme"
      aria-keyshortcuts="Alt+Shift+0"
      title="Restore original theme (Alt + Shift + 0)"
      @click="choose(original)"
    >
      Original
    </UButton>
    <UButton
      class="size-8 shrink-0 justify-center p-0"
      icon="i-lucide-x"
      aria-label="Close theme controls"
      title="Close theme controls"
      variant="soft"
      color="neutral"
      @click="closeControls"
    />
  </div>
  <div
    v-if="active && !mounted && !opening"
    class="fixed inset-x-0 bottom-6 z-50 mx-auto flex w-fit max-w-[95vw] items-center gap-2 rounded-lg border border-default bg-default p-2 text-sm text-highlighted shadow-md"
    role="status"
  >
    <template v-if="failed">
      <span class="ms-2">Studio unavailable.</span>
      <UButton
        color="neutral"
        @click="start"
      >
        Retry
      </UButton>
    </template>
    <template v-else>
      <UIcon
        name="i-lucide-loader-circle"
        class="ms-2 size-4 motion-safe:animate-spin"
      />
      Opening Brand Studio…
    </template>
    <UButton
      icon="i-lucide-x"
      aria-label="Cancel"
      variant="ghost"
      color="neutral"
      @click="close"
    />
  </div>
</template>

<style scoped>
/* Allow an intent-warmed frame to lay out at its final size without
   exposing it to pointer or keyboard interaction before showModal. */
dialog:not([open]) {
  display: block;
  visibility: hidden;
  pointer-events: none;
}
:global(html:has(dialog[aria-label="Brand Studio"][open])) {
  overflow: hidden;
}
</style>
