import type { StudioHostConfig } from '@happydesigns/id'
import { parseStudioDocument } from '@happydesigns/id/studio/core'
import { happydesignsBrandGuide, happydesignsRuntimeAssets } from '../../src/brand/brand-guide'
import { happydesignsBrandTheme } from '../../src/brand/brand-theme'
import studioDocument from '../../src/brand/brand.studio.json'

export default defineAppConfig({
  idStudio: {
    packageAsset: '/studio-packages/id-0.2.0-457a2307249b.tgz',
    document: parseStudioDocument(studioDocument),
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
  navigation: {
    sub: 'aside'
  },
  seo: {
    title: 'happydesigns brand guide',
    description: 'Thoughtful design guidance for the happydesigns brand system.'
  },
  header: {
    title: 'happydesigns',
    logo: {
      light: happydesignsRuntimeAssets.logos?.wordmark?.src,
      dark: happydesignsRuntimeAssets.logos?.wordmarkInverse?.src,
      alt: 'happydesigns',
      class: 'h-6 w-auto',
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
