import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import studioDocument from '../src/brand/brand.studio.json' with { type: 'json' }
import { writeBrandLayer } from '../scripts/brand-layer'

const guideOverrides = fileURLToPath(new URL('./remark/guide-overrides.mjs', import.meta.url))
const entries = Object.entries(studioDocument.theme.ui).filter(([key]) => !['colors', 'icons'].includes(key))
const guideCss = fileURLToPath(new URL('./app/assets/css/guide.css', import.meta.url))
const outputDir = fileURLToPath(new URL('../.output', import.meta.url))
const checkBuildDir = process.env.HD_DOCS_BUILD_DIR
  ? fileURLToPath(new URL(`${process.env.HD_DOCS_BUILD_DIR}/`, import.meta.url))
  : undefined

export default defineNuxtConfig({
  extends: ['..', '@happydesigns/id/studio', '@happydesigns/id/guide', 'docus'],

  modules: [
    '@nuxt/eslint'
  ],

  $meta: {
    name: 'happydesigns-brand-guide'
  },

  devtools: {
    enabled: process.env.NUXT_DEVTOOLS !== 'false'
  },

  css: [guideCss],

  // Docus registers color mode before Nuxt UI can apply its module default.
  // Keep component hover transitions, but switch the global theme atomically.
  colorMode: {
    disableTransition: true
  },

  content: {
    build: {
      markdown: {
        highlight: {
          theme: { default: 'material-theme', light: 'material-theme-lighter', dark: 'material-theme-palenight' }
        },
        remarkPlugins: {
          [guideOverrides]: { options: { entries } }
        }
      }
    }
  },

  mdc: {
    highlight: {
      themes: ['material-theme', 'material-theme-lighter', 'material-theme-palenight']
    }
  },

  ui: {
    fonts: true,
    prose: true
  },

  // Docus resolves edit links relative to the repository root.
  // AppHeaderCTA places the repository link before the site controls.
  appConfig: { github: { rootDir: 'docs', url: '' } },
  runtimeConfig: {
    idStudioSource: fileURLToPath(new URL('../src/brand/brand.studio.json', import.meta.url))
  },

  // Validation runs must not overwrite the content database of an active dev
  // server. Nuxt Content emits empty browser dumps during prepare.
  buildDir: checkBuildDir,

  // Use the same template registry as the installed ID Studio layer.
  alias: {
    '#docus-search': fileURLToPath(new URL('./app/components/app/AppSearch.vue', import.meta.resolve('docus'))),
    // Resolve the DOM renderer from the same Unhead instance as Nuxt.
    '#guide-head': createRequire(import.meta.resolve('nuxt')).resolve('@unhead/vue/client'),
    '#guide-editor': fileURLToPath(new URL('./editor.ts', import.meta.resolve('@happydesigns/id/studio'))),
    '#guide-projects': fileURLToPath(new URL('./app/composables/useStudioProjects.ts', import.meta.resolve('@happydesigns/id/studio'))),
    '#guide-defaults': fileURLToPath(new URL('./preview-defaults.ts', import.meta.resolve('@happydesigns/id/studio'))),
    '#guide-preview': fileURLToPath(new URL('./preview.ts', import.meta.resolve('@happydesigns/id/studio'))),
    '#guide-templates': fileURLToPath(new URL('./templates.ts', import.meta.resolve('@happydesigns/id/studio')))
  },

  routeRules: {
    '/docs': { redirect: '/docs/guide/overview' },
    '/docs/guide': { redirect: '/docs/guide/overview' },
    '/docs/guide/': { redirect: '/docs/guide/overview' },
    '/docs/overview': { redirect: '/docs/guide/overview' },
    '/docs/colors': { redirect: '/docs/guide/colors' },
    '/docs/typography': { redirect: '/docs/guide/typography' },
    '/docs/logos': { redirect: '/docs/guide/logos' },
    '/docs/voice': { redirect: '/docs/guide/voice' }
  },

  compatibilityDate: 'latest' as const,

  nitro: {
    cloudflare: { nodeCompat: true },
    output: {
      dir: outputDir
    },
    prerender: {
      // Docus discovers every guide route from the entry pages. Keep rendering
      // serial so the content database and page payloads stay within CI memory.
      concurrency: 1,
      failOnError: true
    }
  }, hooks: {
    'builder:watch': (_event, path) => {
      const file = path.replaceAll('\\', '/')
      if (file.endsWith('src/brand/brand.studio.json') || /app\/assets\/logos\/[^/]+\.svg$/.test(file)) writeBrandLayer()
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never' as const,
        braceStyle: '1tbs' as const
      }
    }
  },

  // Keep the guide self-contained. Preload only the typeface used for reading.
  fonts: {
    provider: 'local',
    families: [
      {
        name: 'Bricolage Grotesque',
        src: '/review-fonts/bricolagegrotesque.woff2',
        weight: '200 800',
        style: 'normal',
        display: 'swap',
        preload: true,
        // A regular Arial fallback makes bold page titles too narrow.
        fallbacks: []
      },
      {
        name: 'Geist Mono',
        src: '/review-fonts/geistmono.woff2',
        weight: '100 900',
        style: 'normal',
        display: 'swap',
        preload: false,
        fallbacks: ['Courier New']
      }
    ]
  },

  icon: {
    provider: 'server',
    fallbackToApi: false,
    serverBundle: {
      // Only fetch the selected draft's icons from the guide's own server.
      collections: [
        'lucide', 'simple-icons', 'vscode-icons',
        'bi', 'heroicons', 'iconoir', 'material-symbols', 'ph', 'pixelarticons', 'ri', 'tabler'
      ]
    },
    clientBundle: {
      scan: true,
      icons: [
        // Keep the current mode visible when a saved Studio icon pack
        // replaces the SSR pair before the rest of that pack has loaded.
        'bi:sun', 'bi:moon',
        'heroicons:sun', 'heroicons:moon',
        'iconoir:sun-light', 'iconoir:half-moon',
        'material-symbols:light-mode-outline-rounded', 'material-symbols:dark-mode-outline-rounded',
        'ph:sun', 'ph:moon',
        'pixelarticons:sun', 'pixelarticons:moon',
        'ri:sun-line', 'ri:moon-line',
        'tabler:sun', 'tabler:moon',
        // The guide and Studio select these icons from data at runtime.
        'lucide:focus',
        'lucide:file-plus',
        'lucide:folder-plus',
        'lucide:tag',
        'lucide:clapperboard',
        'lucide:coffee',
        'lucide:inbox',
        'lucide:layout-dashboard',
        'lucide:paperclip',
        'lucide:shopping-cart',
        'lucide:terminal',
        'lucide:trending-up',
        'lucide:repeat-2',
        'lucide:sparkles',
        'lucide:layout-grid',
        'lucide:blocks',
        'lucide:layout-template',
        'vscode-icons:file-type-bun',
        'vscode-icons:file-type-css',
        'vscode-icons:file-type-json',
        'vscode-icons:file-type-npm',
        'vscode-icons:file-type-nuxt',
        'vscode-icons:file-type-pnpm',
        'vscode-icons:file-type-typescript',
        'vscode-icons:file-type-yarn'
      ]
    }
  }
})
