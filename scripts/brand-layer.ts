import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createStudioRuntimeFiles, parseStudioDocument } from '@happydesigns/id/studio/core'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')

export function createBrandLayerFiles() {
  const document = parseStudioDocument(readFileSync(resolve(rootDir, 'src/brand/brand.studio.json'), 'utf8'))
  const { brand: happydesignsBrand, theme: happydesignsBrandTheme } = document
  const runtime = createStudioRuntimeFiles(document, { styles: 'fragment' })
  const happydesignsRuntimeAssets = happydesignsBrand.assets

  return {
    'app/app.config.ts': runtime['app/app.config.ts']!.replace('brand.studio.json', 'src/brand/brand.studio.json'),
    'app/brand.generated.json': `${JSON.stringify({
      theme: happydesignsBrandTheme,
      assets: happydesignsRuntimeAssets
    }, null, 2)}\n`,
    'app/assets/css/brand.generated.css': runtime['app/assets/css/brand.css']!.replace('brand.studio.json', 'src/brand/brand.studio.json')
  } as const
}

export function writeBrandLayer() {
  for (const [relativePath, contents] of Object.entries(createBrandLayerFiles())) {
    const output = resolve(rootDir, relativePath)
    mkdirSync(dirname(output), { recursive: true })
    if (!existsSync(output) || readFileSync(output, 'utf8') !== contents) writeFileSync(output, contents, 'utf8')
  }
}
