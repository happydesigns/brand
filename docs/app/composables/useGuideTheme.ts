import { createStudioDocument, type StudioDocument } from '@happydesigns/id/studio/core'
import { nuxtUiBrandTheme } from '@happydesigns/id/themes/nuxt-ui'
import { studioDraftNumbers, guidePreviewTheme, type StudioSession } from '#guide-editor'
import { previewUi, studioPreviewCss } from '#guide-preview'
import { renderDOMHead } from '#guide-head'
import { useStudioProjects } from '#guide-projects'

const original = 'catalog:host'
const nuxt = 'catalog:nuxt-ui'
type Choice = { key: string, label: string }

export function useGuideTheme() {
  const { idStudio } = useAppConfig()
  const controlsKey = `id-studio:1:${idStudio.document.brand.packageName || idStudio.document.brand.name}:controls`
  const controls = useState<'open' | 'closed' | null>('guide-theme-controls', () => null)
  function setControls(value: 'open' | 'closed') {
    controls.value = value
    try {
      localStorage.setItem(controlsKey, value)
    } catch {
      // The in-memory choice still applies while navigating the guide.
    }
  }
  const current = useState('guide-theme', () => original)
  const presets = Object.entries(idStudio.brands).map(([name, document]) => ({
    key: 'catalog:brand:' + name, label: document.theme.label
  }))
  const choices = useState<Choice[]>('guide-theme-list', () => [
    { key: original, label: idStudio.document.theme.label },
    ...presets,
    { key: nuxt, label: nuxtUiBrandTheme.label }
  ])
  const request = useState<{ key: string } | null>('guide-theme-request', () => null)
  const selectedDocument = useState<StudioDocument | undefined>('guide-theme-document')
  function choose(key: string) {
    if (key !== current.value) request.value = { key }
  }
  return { current, choices, original, choose, request, selectedDocument, controls, controlsKey, setControls }
}

// One owner per guide layout. Read Studio's own selection after closing
// (including Escape and browser Back), without mounting Studio on docs pages.
export function useGuideThemeSync() {
  const state = useGuideTheme()
  const { current, choices, request, selectedDocument, controls, controlsKey, setControls } = state
  const config = useAppConfig()
  const route = useRoute()
  const seed = config.idStudio.document
  const scope = seed.brand.packageName || seed.brand.name
  const lastKey = `id-studio:1:${scope}:active`
  const hostUi = config.ui
  const notice = ref('')
  const toast = useToast()
  const { projects, listProjects } = useStudioProjects(notice)
  const head = injectHead()
  const css = ref('')
  useHead(() => ({
    htmlAttrs: {
      'data-home-preview': css.value ? 'true' : undefined,
      'data-guide-controls': controls.value === 'open' ? 'true' : undefined
    },
    style: [{ key: 'guide-theme', textContent: css.value }]
  }))

  const catalog = new Map<string, StudioDocument>([
    [nuxt, createStudioDocument({ name: 'nuxt-ui', colors: {} }, nuxtUiBrandTheme)]
  ])
  for (const [name, document] of Object.entries(config.idStudio.brands)) {
    catalog.set('catalog:brand:' + name, document)
  }

  function apply(key: string) {
    const doc = key === original ? undefined : catalog.get(key) ?? projects.value.find(item => item.id === key)?.draft
    const theme = doc && guidePreviewTheme(doc, seed)
    css.value = theme ? studioPreviewCss(theme) : ''
    config.ui = theme
      ? previewUi(hostUi, seed.theme.ui ?? {}, theme.theme.ui ?? {}) as typeof hostUi
      : hostUi
    selectedDocument.value = theme
    current.value = theme ? key : original
  }

  function refresh() {
    if (route.query.idPreview !== undefined || route.path.startsWith('/studio')) return
    try {
      if (controls.value === null) {
        const savedControls = localStorage.getItem(controlsKey)
        if (savedControls === 'open' || savedControls === 'closed') controls.value = savedControls
      }
      listProjects()
      const originals = choices.value.filter(entry => entry.key === original || catalog.has(entry.key))
      const autoName = (item: StudioSession) => item.draft.theme.label === item.baseline.theme.label
        && originals.some(entry => entry.label === item.baseline.theme.label)
      const numbers = studioDraftNumbers(projects.value, autoName)
      choices.value = [...originals, ...projects.value.map(item => ({
        key: item.id,
        label: (autoName(item) ? 'Draft ' + numbers.get(item.id) + ' · ' : '') + item.draft.theme.label
      }))]
      const saved = localStorage.getItem(lastKey)
      // Former presets now use the host palette. Never rewrite a saved draft.
      const promoted = saved?.startsWith('catalog:brand:') && !catalog.has(saved)
      if (promoted) localStorage.setItem(lastKey, original)
      apply(promoted ? original : saved || original)
      // Also handle existing Studio selections and the first random draft.
      if (controls.value === null && current.value !== original) setControls('open')
    } catch {
      apply(original)
      toast.add({ title: 'Saved themes are unavailable in this browser.', color: 'warning' })
    }
  }

  watch(request, (choice) => {
    if (!choice) return
    apply(choice.key)
    // Flush the reactive head after Vue updates the component classes, so the
    // new section spacing and its container/font tokens paint in one frame.
    void nextTick(() => renderDOMHead(head))
    try {
      localStorage.setItem(lastKey, current.value)
    } catch {
      toast.add({ title: 'Theme selected for this page only. Browser storage is unavailable.', color: 'warning' })
    }
  })
  // Hydrate the server markup first. Let Unhead take over in the same
  // render as the validated session, before removing the temporary rules.
  onMounted(() => {
    refresh()
    const initial = document.getElementById('guide-first-paint')
    if (!initial) return
    const off = head.hooks?.hook('dom:rendered', () => {
      initial.remove()
      off?.()
    })
    if (!off || !css.value) {
      initial.remove()
      off?.()
    }
  })
  onBeforeUnmount(() => {
    if (css.value) config.ui = hostUi
  })
  return { ...state, refresh }
}
