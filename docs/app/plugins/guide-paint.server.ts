import { nuxtUiBrandTheme } from '@happydesigns/id/themes/nuxt-ui'
import { guidePreviewTheme, type StudioSession } from '#guide-editor'
import { projectPrefix } from '#guide-projects'
import { createPreviewDefaultsCss } from '#guide-defaults'

type Document = StudioSession['draft']
type Paint = {
  active: string
  prefix: string
  seed: Document
  catalog: Record<string, Document>
  defaults: string
}

// Runs synchronously at bodyOpen. Keep this function self-contained. Only
// trusted build data goes into the script. Browser data goes through CSSOM,
// never into HTML, selectors or stylesheet text.
function paint(browser: Window, options: Paint, normalize: typeof guidePreviewTheme) {
  const { document, location } = browser
  if (new URLSearchParams(location.search).has('idPreview') || location.pathname.startsWith('/studio')) return
  let style: HTMLStyleElement | undefined
  try {
    const key = browser.localStorage.getItem(options.active)
    if (!key || key === 'catalog:host' || !/^[\w:-]{1,200}$/.test(key)) return
    let doc = key.startsWith('catalog:') ? options.catalog[key] : undefined
    if (!doc) {
      const session = JSON.parse(browser.localStorage.getItem(options.prefix + key) || 'null')
      if (!session || session.id !== key || !Number.isFinite(session.updatedAt) || session.baseline?.version !== 1 || session.draft?.version !== 1) return
      doc = session.draft
    }
    if (!doc) return
    const { brand, theme } = normalize(doc, options.seed)
    const roles = theme.ui?.colors
    if (!roles || !brand.colors || !theme.name || !brand.name) return

    style = document.createElement('style')
    style.id = 'guide-first-paint'
    style.textContent = options.defaults
    document.head.appendChild(style)
    const sheet = style.sheet!
    const rule = (selector: string) => {
      const index = sheet.insertRule(selector + '{}', sheet.cssRules.length)
      return (sheet.cssRules[index] as CSSStyleRule).style
    }
    const light = rule(':root:root')
    const dark = rule(':root:root.dark')
    const set = (target: CSSStyleDeclaration, name: string, value: unknown) => {
      if (typeof value !== 'string' || value.length > 512 || !/^--[\w-]+$/.test(name)
        || !/^[\w #.,%()'"+*/-]+$/.test(value) || /(?:url|image|src|attr|paint|element)\s*\(|\/\*/i.test(value)) return
      target.setProperty(name, value)
    }
    const palette = (name: string) => name === 'neutral' ? 'old-neutral' : name
    const shades = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const
    for (const [name, scale] of Object.entries(brand.colors)) {
      const token = '--color-' + palette(name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase())
      if (typeof scale === 'string') set(light, token, scale)
      else for (const shade of shades) {
        const fallback = sheet.cssRules[0] as CSSStyleRule
        if (scale[shade] || !fallback.style.getPropertyValue(token + '-' + shade)) {
          set(light, token + '-' + shade, scale[shade] || scale[500] || Object.values(scale)[0])
        }
      }
    }
    for (const [role, name] of Object.entries(roles)) {
      if (typeof name !== 'string' || !/^[\w-]+$/.test(name)) continue
      for (const shade of shades) set(light, '--ui-color-' + role + '-' + shade, 'var(--color-' + palette(name) + '-' + shade + ')')
    }
    for (const [name, value] of Object.entries(theme.cssVariables?.light ?? {})) set(light, name, value)
    for (const [name, value] of Object.entries(theme.cssVariables?.dark ?? {})) set(dark, name, value)
    for (const [name, value] of Object.entries({ ...brand.typography, ...theme.typography })) set(light, '--font-' + name, value)
    // The hero is rendered as a neutral solid action by SSR. Paint the
    // selected neutral variant until Nuxt UI hydrates its real classes.
    const button = theme.ui?.button as { defaultVariants?: { variant?: string } } | undefined
    const variant = button?.defaultVariants?.variant
    if (variant && variant !== 'solid') {
      const action = rule('.guide-hero a')
      action.backgroundColor = ['ghost', 'link'].includes(variant) ? 'transparent' : 'var(--ui-bg-elevated)'
      action.color = variant === 'outline' ? 'var(--ui-text-highlighted)' : 'var(--ui-text)'
      if (variant === 'outline' || variant === 'subtle') action.boxShadow = 'inset 0 0 0 1px var(--ui-border-accented)'
    }
    const html = document.documentElement
    html.dataset.guideCoral = String(roles.primary === 'coral')
    html.dataset.guideSand = String(roles.neutral === 'sand')
    html.dataset.homePreview = 'true'
  } catch {
    style?.remove()
  }
}

export default defineNuxtPlugin(() => {
  const route = useRoute()
  if (route.path.startsWith('/studio') || route.query.idPreview !== undefined) return
  const { document: { brand, theme }, brands } = useAppConfig().idStudio
  // Only send the fields used by ID's normalization. The original is already
  // present in the server HTML and needs no extra cache or theme snapshot.
  const options = {
    active: `id-studio:1:${brand.packageName || brand.name}:active`,
    prefix: projectPrefix,
    seed: { theme: { cssVariables: theme.cssVariables, ui: { colors: theme.ui?.colors } } },
    catalog: {
      'catalog:nuxt-ui': { brand: { name: 'nuxt-ui', colors: {} }, theme: {
        name: nuxtUiBrandTheme.name, typography: nuxtUiBrandTheme.typography,
        ui: { colors: nuxtUiBrandTheme.ui?.colors }, cssVariables: nuxtUiBrandTheme.cssVariables
      } },
      ...Object.fromEntries(Object.entries(brands).map(([name, preset]) => [
        'catalog:brand:' + name, {
          brand: { name: preset.brand.name, colors: preset.brand.colors, typography: preset.brand.typography },
          theme: { name: preset.theme.name, typography: preset.theme.typography,
            ui: { colors: preset.theme.ui?.colors }, cssVariables: preset.theme.cssVariables }
        }
      ]))
    },
    defaults: createPreviewDefaultsCss(':root:root')
  }
  const data = JSON.stringify(options).replaceAll('<', '\\u003c')
  useHead({ script: [{
    key: 'guide-paint',
    tagPosition: 'bodyOpen',
    innerHTML: `(${paint.toString()})(window,${data},${guidePreviewTheme.toString()})`
  }] })
})
