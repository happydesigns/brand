import type { StudioHostConfig } from '@happydesigns/id'
import { parseStudioDocument } from '@happydesigns/id/studio/core'
import { happydesignsBrandGuide, happydesignsRuntimeAssets } from '../../src/brand/brand-guide'
import { happydesignsBrandTheme } from '../../src/brand/brand-theme'
import studioDocument from '../../src/brand/brand.studio.json'

const host = parseStudioDocument(studioDocument)

// Compare secondary colors without changing the shipped theme or saved drafts.
const plum = structuredClone(studioDocument)
plum.theme.name = 'plum'
plum.theme.label = 'Plum'
plum.theme.description = 'happydesigns with Plum instead of Dusk for secondary actions.'
plum.theme.ui.colors.secondary = 'plum'

export default defineAppConfig({
  guideNavigation: {
    chapterLink: 'inline-flex items-center py-2.5 font-medium text-highlighted hover:underline underline-offset-4 focus-visible:outline-primary aria-[current=page]:font-semibold'
  },
  guideSurfaces: {
    paper: 'bg-white dark:bg-elevated',
    workbench: 'bg-muted',
    showcase: 'guide-showcase [--guide-preview:var(--color-white)] dark:[--guide-preview:var(--ui-bg-elevated)] [--guide-selection:color-mix(in_srgb,var(--ui-color-neutral-200),var(--ui-color-neutral-300))] dark:[--guide-selection:var(--ui-bg-accented)]'
  },
  idStudio: {
    document: host,
    brands: { plum: parseStudioDocument(plum) } as Record<string, typeof host>,
    sourcePath: 'src/brand/brand.studio.json',
    home: '/',
    documentation: '/docs/guide/overview',
    host: {
      name: 'happydesigns/brand',
      logo: { kind: 'wordmark', light: '/logos/happydesigns-wordmark.svg', dark: '/logos/happydesigns-wordmark-inverse.svg' }
    },
    templates: { docs: { label: 'Docs', owner: 'docus', route: '/docs/guide/overview', routePrefix: '/docs/guide' } }
  } satisfies StudioHostConfig,
  ui: {
    contentToc: { slots: { linkText: 'whitespace-normal wrap-anywhere' } },
    header: {
      slots: {
        left: 'min-w-0 [&>a]:min-w-0'
      }
    },
    pageHeader: { slots: { title: 'guide-page-title', links: 'guide-page-actions' } },
    pageHero: {
      slots: {
        container: 'pt-12 pb-6 sm:pt-16 sm:pb-10 md:grid md:grid-cols-2 md:items-center md:gap-10 md:py-16 lg:py-20',
        title: 'tracking-normal font-semibold text-balance max-[360px]:text-[42px] md:text-5xl lg:text-6xl xl:text-7xl'
      }
    },
    icons: {
      loading: 'i-lucide-refresh-cw',
      close: 'i-lucide-x',
      check: 'i-lucide-check',
      chevronDown: 'i-lucide-chevron-down',
      chevronRight: 'i-lucide-chevron-right',
      arrowLeft: 'i-lucide-arrow-left',
      arrowRight: 'i-lucide-arrow-right',
      light: 'i-lucide-sun',
      dark: 'i-lucide-moon',
      system: 'i-lucide-monitor'
    },
    prose: {
      a: { base: 'border-b-0 underline underline-offset-4' },
      codeTree: {
        slots: {
          root: 'overflow-hidden'
        }
      }
    }
  },
  id: {
    name: 'happydesigns-brand',
    theme: happydesignsBrandTheme,
    defaultTheme: happydesignsBrandTheme.name,
    themes: [happydesignsBrandTheme],
    assets: happydesignsRuntimeAssets,
    guide: happydesignsBrandGuide
  },
  docus: {
    locale: 'en',
    colorMode: ''
  },
  navigation: { sub: 'aside' },
  seo: {
    titleTemplate: '%s · happydesigns',
    title: 'happydesigns brand guide',
    description: 'Thoughtful design guidance for the happydesigns brand system.'
  },
  header: {
    title: 'happydesigns',
    logo: {
      light: happydesignsRuntimeAssets.logos?.wordmark?.src,
      dark: happydesignsRuntimeAssets.logos?.wordmarkInverse?.src,
      alt: 'happydesigns',
      class: 'h-6 w-auto aspect-[338/58]',
      wordmark: { light: happydesignsRuntimeAssets.logos?.wordmark?.src, dark: happydesignsRuntimeAssets.logos?.wordmarkInverse?.src },
      favicon: '/favicon.svg',
      brandAssetsUrl: '/docs/guide/logos'
    }
  },
  toc: {
    title: 'On this page'
  },
  assistant: {
    floatingInput: false,
    explainWithAi: false
  }
})
