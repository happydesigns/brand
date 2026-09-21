import { expect, it } from 'vitest'
import { createBrandLayerFiles, writeBrandLayer } from './brand-layer'

it('generates the public brand layer', () => {
  writeBrandLayer()

  expect(Object.keys(createBrandLayerFiles())).toEqual([
    'app/app.config.ts',
    'app/brand.generated.json',
    'app/assets/css/brand.generated.css'
  ])
})
