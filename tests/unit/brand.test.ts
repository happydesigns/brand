import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createBrandGuideAssets, createThemeCssVars } from '@happydesigns/id'
import { cssVariablesAdapter } from '@happydesigns/id/adapters/css-variables'
import { unzipSync } from 'fflate'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { happydesignsBrandGuide, brandGuide, happydesignsRuntimeAssets } from '../../src/brand/brand-guide'
import {
  cssVariables,
  happydesignsBrandTheme,
  happydesignsSemanticColors,
  happydesignsUiConfig
} from '../../src/brand/brand-theme'
import { happydesignsBrand } from '../../src/brand/brand'
import { createBrandLayerFiles, readBrandDocument } from '../../scripts/brand-layer'
import { createLogoFiles } from '../../scripts/brand-logos'

describe('neutral brand definition', () => {
  it('preserves the happydesigns palette, roles, typography, and runtime assets', () => {
    expect(Object.keys(happydesignsBrand.colors.sand)).toEqual(Object.keys(happydesignsBrand.colors.peach))
    expect(happydesignsBrand.colors.sand[100]).toBe('#F5F0EA')
    expect(happydesignsBrand.roles.signature).toBe('coral')
    expect(happydesignsBrand.typography.sans).toBeTruthy()
    expect(happydesignsBrand.assets.logos.signature.src).toBe('/logos/happydesigns-signature.svg')
  })
})

describe('adapter outputs', () => {
  it('maps the neutral definition into the complete Nuxt UI theme', () => {
    expect(happydesignsBrandTheme.ui?.colors).toEqual(happydesignsSemanticColors)
    expect(happydesignsBrandTheme.cssVariables).toEqual(cssVariables)
    expect(happydesignsBrandTheme.typography).toEqual(happydesignsBrand.typography)

    for (const [component, config] of Object.entries(happydesignsUiConfig)) {
      expect(happydesignsBrandTheme.ui?.[component]).toEqual(config)
    }
  })

  it('keeps generated layer files equal to the adapter outputs', () => {
    const output = cssVariablesAdapter.transform(happydesignsBrand, {
      prefix: '',
      selector: '@theme static',
      includeRoles: false
    })
    const generated = createBrandLayerFiles()
    for (const [path, content] of Object.entries(generated)) {
      expect(readFileSync(resolve(process.cwd(), path), 'utf8').replace(/\r\n/g, '\n')).toBe(content)
    }

    expect(generated['app/assets/css/brand.generated.css']).toContain(output.css)
    expect(output.variables['--color-sand-100']).toBe(happydesignsBrand.colors.sand[100])
    expect(output.variables['--color-sand-150']).toBeUndefined()
  })

  it('keeps standalone logos, icons and the download in sync with the brand', () => {
    const files = createLogoFiles(readBrandDocument())
    for (const [path, content] of Object.entries(files)) {
      const current = readFileSync(path)
      const actual = path.endsWith('.svg') ? Buffer.from(current.toString().replace(/\r\n/g, '\n')) : current
      expect(actual.equals(content), `Run pnpm generate:layer to refresh ${path}`).toBe(true)
    }
  })

  it('propagates a new signature color to all downloads without page CSS', () => {
    const document = readBrandDocument()
    const original = createLogoFiles(document)
    document.brand.colors.coral = { ...happydesignsBrand.colors.coral, 400: '#123456' }
    const files = createLogoFiles(document)
    const archive = unzipSync(files['docs/public/happydesigns-logos.zip']!)
    for (const [path, content] of Object.entries(files)) {
      if (!path.endsWith('.svg')) continue
      const svg = Buffer.from(content).toString()
      expect(svg).toContain('#123456')
      expect(svg).not.toContain('var(')
      if (path.startsWith('public/logos/')) expect(Buffer.from(archive[path.slice('public/logos/'.length)]!).equals(content)).toBe(true)
    }
    const icon = Buffer.from(archive['app-icon.png']!)
    expect(icon.equals(files['public/app-icon.png']!)).toBe(true)
    expect(icon.equals(original['public/app-icon.png']!)).toBe(false)
  })

  it('renders the semantic theme variables for SSR without duplicating them in main CSS', () => {
    const themeCss = createThemeCssVars(happydesignsBrandTheme)
    const mainCss = readFileSync(resolve(process.cwd(), 'app/assets/css/main.css'), 'utf8')

    expect(themeCss).toContain(':root {')
    expect(themeCss).toContain(`--ui-bg-elevated: ${cssVariables.light['--ui-bg-elevated']};`)
    expect(themeCss).toContain(`--hd-bg-raised: ${cssVariables.light['--hd-bg-raised']};`)
    expect(themeCss).toContain('.dark {')
    expect(themeCss).toContain(`--hd-bg-raised: ${cssVariables.dark['--hd-bg-raised']};`)
    expect(themeCss).toContain('--font-sans:')
    expect(mainCss).not.toContain('--hd-bg-raised:')
    expect(mainCss).not.toContain('--hd-text-body:')
  })
})

function relativeLuminance(hex: string) {
  if (!/^#[a-f0-9]{6}$/i.test(hex)) throw new Error(`Expected an opaque sRGB hex color, got ${hex}`)
  const channels = hex.slice(1).match(/.{2}/g)?.map(value => Number.parseInt(value, 16) / 255) ?? []
  const [red = 0, green = 0, blue = 0] = channels.map(value => (
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  ))

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrastRatio(first: string, second: string) {
  const firstLuminance = relativeLuminance(first)
  const secondLuminance = relativeLuminance(second)
  const lighter = Math.max(firstLuminance, secondLuminance)
  const darker = Math.min(firstLuminance, secondLuminance)

  return (lighter + 0.05) / (darker + 0.05)
}

// Follow the configured roles, so a change of shade also changes what is tested.
function resolveColor(value: string) {
  if (value === 'var(--color-white)') return '#FFFFFF'
  if (value === 'var(--color-warm-white)') return happydesignsBrand.colors.warmWhite
  const token = value.match(/^var\(--color-([a-z-]+?)(?:-(\d+))?\)$/)
  if (!token) return value
  const palette = happydesignsBrand.colors[token[1] as keyof typeof happydesignsBrand.colors]
  return typeof palette === 'string' ? palette : Reflect.get(palette, token[2]!) as string
}

describe('guide text on reading surfaces', () => {
  it('keeps light Elevated distinct from Section without changing Sand 200', () => {
    expect(cssVariables.light['--ui-bg-elevated']).toBe('#EDE6DE')
    expect(happydesignsBrand.colors.sand[200]).toBe('#F0E9E2')
  })

  for (const mode of ['light', 'dark'] as const) {
    const tokens = cssVariables[mode]
    for (const role of ['--ui-text', '--ui-text-muted', '--hd-text-body', '--hd-text-label'] as const) {
      it(`${mode} ${role} supports normal text on all four surfaces`, () => {
        for (const surface of ['--ui-bg', '--ui-bg-muted', '--ui-bg-elevated', '--hd-bg-raised'] as const) {
          const ratio = contrastRatio(resolveColor(tokens[role]), resolveColor(tokens[surface]))
          expect(ratio, `${role} on ${surface}`).toBeGreaterThanOrEqual(4.5)
        }
      })
    }
    it(`${mode} inverted text is readable on solid neutral buttons`, () => {
      expect(contrastRatio(resolveColor(tokens['--ui-text-inverted']), resolveColor(tokens['--ui-bg-inverted']))).toBeGreaterThanOrEqual(4.5)
    })
  }
})

describe('public layer and guide separation', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  it('derives guide facts from the neutral definition and adapter output', () => {
    expect(happydesignsBrandGuide).not.toHaveProperty('ui')
    expect(happydesignsBrandGuide.palette).toEqual(happydesignsBrand.colors)
    expect(happydesignsBrandGuide.semanticColors).toEqual(happydesignsSemanticColors)
    expect(happydesignsBrandGuide.cssVariables).toEqual(happydesignsBrandTheme.cssVariables)
    expect(happydesignsBrandGuide.typography).toEqual(happydesignsBrandTheme.typography)
    expect(happydesignsRuntimeAssets).toEqual(happydesignsBrand.assets)
    expect(createBrandGuideAssets(brandGuide.assets).logos).toEqual(happydesignsRuntimeAssets.logos)
  })

  it('applies the public layer app config without guide content', async () => {
    vi.stubGlobal('defineAppConfig', <T>(config: T) => config)
    const { default: appConfig } = await import('../../app/app.config')
    expect(appConfig.brand.assets).toEqual(happydesignsRuntimeAssets)
    expect(appConfig.ui).toEqual(happydesignsBrandTheme.ui)
    expect(appConfig).not.toHaveProperty('id')
  })

  it('adds guide content only in the guide app', async () => {
    vi.stubGlobal('defineAppConfig', <T>(config: T) => config)

    const { default: appConfig } = await import('../../docs/app/app.config')

    expect(appConfig.id.assets).toEqual(happydesignsRuntimeAssets)
    expect(appConfig.id.guide).toBeDefined()
  })

  it('ships the referenced logo assets', () => {
    for (const asset of Object.values(happydesignsRuntimeAssets.logos)) {
      expect(readFileSync(resolve(process.cwd(), 'public', asset.src.replace(/^\//, '')))).toBeTruthy()
    }
  })

  it('exports a CSS fragment while the consuming app owns the framework entry', async () => {
    vi.stubGlobal('defineNuxtConfig', <T>(config: T) => config)
    const { default: layer } = await import('../../nuxt.config')
    const manifest = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8'))
    const fragment = readFileSync(resolve(process.cwd(), manifest.exports['./styles.css']), 'utf8')
    expect(layer.modules).toContain('@nuxt/ui')
    expect(layer.modules).not.toContain('docus')
    expect(layer).not.toHaveProperty('css')
    expect(fragment).not.toMatch(/@import ["'](?:tailwindcss|@nuxt\/ui)["']/)
    expect(fragment).not.toContain('.docs-layout')
    expect(createBrandLayerFiles()['app/assets/css/brand.generated.css']).not.toContain('@import')
    for (const dependency of ['@happydesigns/id', 'docus']) {
      expect(manifest.dependencies).not.toHaveProperty(dependency)
    }
  })
})

describe.each([
  {
    label: 'happydesigns',
    scales: Object.fromEntries(Object.values(happydesignsSemanticColors)
      .filter(name => name !== 'sand')
      .map(name => [name, happydesignsBrand.colors[name as keyof typeof happydesignsBrand.colors]])) as Record<string, Record<string, string>>,
    roles: happydesignsSemanticColors
  }
])('$label semantic ramps', ({ scales, roles }) => {
  for (const [name, scale] of Object.entries(scales)) {
    it(name + ' darkens monotonically and supports icons on the guide page', () => {
      const levels = Object.values(scale).map(relativeLuminance)
      expect(levels).toHaveLength(11)
      expect(levels.every((v, i) => !i || v < levels[i - 1]!)).toBe(true)
      // SupportingColors uses accents for icons on Page. The copy uses neutral
      // ink. Actual colored text (links, badges, etc.) is audited by axe.
      for (const [mode, stop] of [['light', 500], ['dark', 400]] as const) {
        const page = resolveColor(cssVariables[mode]['--ui-bg'])
        expect(contrastRatio(scale[stop]!, page), `${name}-${stop} on ${mode} page`).toBeGreaterThanOrEqual(3)
      }
    })
  }
  it('uses the mapped Nuxt UI shades in both modes', () => {
    for (const stop of [400, 500] as const) {
      for (const [role, palette] of Object.entries(roles)) {
        if (role === 'neutral') continue
        expect(scales).toHaveProperty(palette)
        expect(Reflect.get(cssVariables[stop === 500 ? 'light' : 'dark'], '--ui-' + role)).toBe('var(--ui-color-' + role + '-' + stop + ')')
      }
    }
  })
})
