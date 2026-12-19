import { readFileSync } from 'node:fs'
import { Resvg } from '@resvg/resvg-js'
import { zipSync } from 'fflate'
import { cssVariablesAdapter } from '@happydesigns/id/adapters/css-variables'
import type { parseStudioDocument } from '@happydesigns/id/studio/core'

type Document = ReturnType<typeof parseStudioDocument>

// Standalone images have no access to the page's CSS custom properties.
export function createLogoFiles({ brand, theme }: Document) {
  const { variables } = cssVariablesAdapter.transform(brand, { prefix: '', includeRoles: false })
  const signature = theme.cssVariables?.light?.['--hd-signature'] ?? ''
  const token = signature.match(/^var\((--[\w-]+)\)$/)?.[1]
  const primary = theme.ui?.colors?.primary
  const accent = token ? variables[token.replace('--ui-color-primary-', `--color-${primary}-`)] : signature
  const ink = variables['--color-graphite']
  const paper = variables['--color-warm-white']
  const tint = variables['--color-peach-200']
  const files: Record<string, Uint8Array> = {}
  const archive: Record<string, Uint8Array> = {}

  for (const logo of Object.values(brand.assets?.logos ?? {})) {
    if (!logo) continue
    const { src, media } = logo
    if (src === '/app-icon.png') continue
    if (!/^\/logos\/[\w-]+\.svg$/.test(src)) throw new Error(`Invalid logo path: ${src}`)
    const name = src.slice('/logos/'.length)
    const template = name.replace(/-inverse\.svg$/, '.svg')
    const source = readFileSync(new URL(`../app/assets/logos/${template}`, import.meta.url), 'utf8')
    const inverse = media === 'dark'
    const paints: Record<string, string | undefined> = {
      ink,
      tint,
      accent,
      letter: inverse ? paper : ink,
      // Preserve the original pure white details in the production marks.
      cutout: inverse ? paper : 'white',
      reduced: inverse ? 'white' : ink,
      tile: inverse ? ink : 'white'
    }
    const svg = source.replace(/\r\n/g, '\n').replace(/var\(--hd-mark-([\w-]+)\)/g, (_, role) => {
      const color = paints[role]
      if (!color || !/^(?:#[\da-f]{6}|white)$/i.test(color)) throw new Error(`Invalid ${role} color for ${name}`)
      return color
    })
    files[`public${src}`] = archive[name] = Buffer.from(svg)
  }

  const symbol = archive['happydesigns-symbol.svg']
  if (!symbol) throw new Error('Missing brand symbol')
  const icon = new Resvg(Buffer.from(symbol), { font: { loadSystemFonts: false } }).render().asPng()
  files['public/favicon.svg'] = symbol
  files['public/app-icon.png'] = archive['app-icon.png'] = icon
  files['app/assets/logos/happydesigns-favicon.png'] = icon
  // Use a fixed local ZIP timestamp so builds are reproducible across time zones.
  files['docs/public/happydesigns-logos.zip'] = zipSync(archive, { mtime: new Date(2000, 0, 1) })
  return files
}
