import { readFileSync } from 'node:fs'
import { test, expect, rgb } from './fixtures'
import source from '../../src/brand/brand.studio.json' with { type: 'json' }

test.describe('first paint without hydration', () => {
  test.use({ javaScriptEnabled: false })

  test('the hero ships the original vector geometry in the HTML', async ({ page }) => {
    const requests: string[] = []
    page.on('request', (req) => {
      if (req.url().endsWith('/schwung.svg') || req.url().endsWith('/brand-sweep-mobile.svg')) requests.push(req.url())
    })
    await page.goto('/')
    const mobile = page.viewportSize()!.width < 768
    const hero = page.locator('.guide-hero > svg:visible')
    await expect(hero).toHaveCount(1)
    await expect(hero).toHaveAttribute('aria-hidden', 'true')
    const file = mobile ? 'brand-sweep-mobile' : 'schwung'
    const original = readFileSync('docs/public/' + file + '.svg', 'utf8')
    const frameSource = original.match(/viewBox="([^"]+)"/)![1]!.split(' ')
    if (!mobile) frameSource[3] = '620'
    await expect(hero).toHaveAttribute('viewBox', frameSource.join(' '))
    const paths = Array.from(original.matchAll(/<path d="([^"]+)"/g), match => match[1])
    expect(await hero.locator('g > path').evaluateAll(nodes => nodes.map(node => node.getAttribute('d')))).toEqual(paths)
    await expect(hero.locator('clipPath')).toHaveCount(mobile ? 0 : 1)
    await expect(hero.locator('circle')).toHaveCount(1)
    const frame = (await hero.boundingBox())!
    if (mobile) expect(Math.abs(frame.height - frame.width * 527 / 811)).toBeLessThan(1)
    expect(requests).toEqual([])
  })
  test('Brand principles renders its original artwork without an image request', async ({ page }) => {
    const requests: string[] = []
    page.on('request', (req) => {
      if (req.url().endsWith('/schwung.svg')) requests.push(req.url())
    })
    await page.goto('/docs/guide/overview')
    const artwork = page.locator('main .not-prose [aria-hidden=true] > svg[viewBox*="785.714"]')
    await expect(artwork).toBeVisible()
    const original = readFileSync('docs/public/schwung.svg', 'utf8')
    await expect(artwork).toHaveAttribute('viewBox', original.match(/viewBox="([^"]+)"/)![1]!)
    const paths = Array.from(original.matchAll(/<path d="([^"]+)"/g), match => match[1])
    expect(await artwork.locator('g > path').evaluateAll(nodes => nodes.map(node => node.getAttribute('d')))).toEqual(paths)
    await expect(artwork.locator('clipPath')).toHaveCount(0)
    await expect(artwork.locator('circle')).toHaveCount(1)
    expect(requests).toEqual([])
  })
})

test('logo previews keep their dimensions with unavailable images', async ({ page }) => {
  await page.route('**/logos/*.svg', route => route.abort())
  await page.goto('/docs/guide/logos')
  for (const name of ['Header', 'App icon', 'Footer', 'Print']) {
    await page.getByRole('tab', { name, exact: true }).click()
    const images = page.getByRole('tabpanel').locator('figure svg[data-hd-mark]')
    await expect(images).toHaveCount(2)
    for (const image of await images.all()) {
      const shape = await image.evaluate((node) => {
        const img = node as SVGSVGElement
        const bounds = img.getBoundingClientRect()
        return { w: bounds.width, h: bounds.height, width: Number(img.getAttribute('width')), height: Number(img.getAttribute('height')) }
      })
      expect(shape.w).toBeGreaterThan(0)
      expect(Math.abs(shape.h - shape.w * shape.height / shape.width)).toBeLessThan(1.5)
    }
  }
})

test('the hero keeps its text grid and caps the illustration on wide screens', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Wide desktop breakpoints')
  await page.goto('/')
  const hero = page.locator('.guide-hero')
  const art = hero.locator(':scope > svg:visible').first()
  for (const width of [768, 772, 820, 1024, 1280, 1408, 1440, 1699, 1920, 2560, 3440]) {
    await page.setViewportSize({ width, height: 1000 })
    const frame = await hero.boundingBox()
    const graphic = await art.boundingBox()
    const title = await hero.locator('h1').boundingBox()
    const chapters = await page.locator('#guide h2').first().boundingBox()
    expect(frame!.width).toBe(width)
    expect(graphic!.x).toBeCloseTo(width / 2)
    expect(graphic!.width).toBeCloseTo(Math.min(width / 2, 704))
    // The peach contour closes diagonally from y=631. Keep that edge offscreen.
    const visibleBottom = await art.evaluate((svg) => {
      const element = svg as SVGSVGElement
      const matrix = element.getScreenCTM()!
      return (element.getBoundingClientRect().bottom - matrix.f) / matrix.d
    })
    expect(visibleBottom).toBeLessThan(631)
    expect(graphic!.y + graphic!.height).toBeCloseTo(frame!.y + frame!.height, 1)
    expect(title!.x).toBeCloseTo(chapters!.x)
    expect(title!.x + title!.width).toBeLessThanOrEqual(graphic!.x)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})

test('logo paint follows the active palette and survives reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  const wordmark = page.locator('header [data-hd-mark="wordmark"]')
  const dot = wordmark.locator('path').last()
  const signature = page.locator('footer [data-hd-mark="signature"]')
  const signatureDot = signature.locator('path').last()
  const mark = signature.locator('path')
  await expect(dot).toHaveCSS('fill', rgb(source.brand.colors.coral[400]))
  await expect(signatureDot).toHaveCSS('fill', rgb(source.brand.colors.coral[400]))
  await expect(mark.nth(1)).toHaveCSS('fill', rgb(source.brand.colors.peach[200]))
  const picker = page.locator('#action').getByRole('button', { name: /Choose theme/ })
  await picker.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await picker.click()
  await page.getByRole('menuitemcheckbox', { name: 'Nuxt UI' }).click()
  await expect(dot).not.toHaveCSS('fill', rgb(source.brand.colors.coral[400]))
  const primary = await dot.evaluate(el => getComputedStyle(el).fill)
  await expect(mark.nth(1)).not.toHaveCSS('fill', rgb(source.brand.colors.peach[200]))
  await expect(mark.first()).toHaveCSS('fill', 'rgb(255, 255, 255)')
  await page.reload()
  await expect(dot).toHaveCSS('fill', primary)
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveClass(/dark/)
  // Wait for both marks to repaint after hydration, including the offscreen footer.
  await signature.scrollIntoViewIfNeeded()
  const onInk = await page.evaluate(() => {
    const sample = document.createElement('span')
    sample.style.color = 'var(--guide-on-ink)'
    document.body.append(sample)
    const color = getComputedStyle(sample).color
    sample.remove()
    return color
  })
  await expect(signatureDot).toHaveCSS('fill', onInk)
  await expect(dot).toHaveCSS('fill', onInk)
  await page.getByRole('button', { name: 'Restore original theme' }).click()
  await expect(dot).toHaveCSS('fill', rgb(source.brand.colors.coral[400]))
  await expect(wordmark.locator('path').first()).toHaveCSS('fill', 'rgb(250, 247, 242)')
})
