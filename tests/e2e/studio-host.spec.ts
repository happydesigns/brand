import { readFileSync } from 'node:fs'
import { strFromU8, unzipSync } from 'fflate'
import { test, expect, rgb } from './fixtures'
import source from '../../src/brand/brand.studio.json' with { type: 'json' }

test('guide exposes the configured brand facts', async ({ page }) => {
  await page.goto('/docs/guide/colors')
  await expect(page.getByText(source.brand.colors.warmWhite, { exact: true }).first()).toBeVisible()
  const light = page.getByRole('figure').filter({ hasText: 'light mode' })
  await expect(light).toContainText(source.theme.cssVariables.light['--ui-bg'])
  await expect(light.getByText(source.theme.cssVariables.light['--ui-bg-elevated'])).toBeVisible()
  await expect(light.getByText('#FFFFFF')).toBeVisible()
  await expect(page.getByRole('figure').filter({ hasText: 'dark mode' })).toContainText(source.theme.cssVariables.dark['--hd-bg-raised'])
  await expect(page.getByText('500 · ' + source.brand.colors.coral[500])).toBeVisible()
  await expect(page.getByText('400 · ' + source.brand.colors.coral[400])).toBeVisible()
  await expect(page.locator('h2#color-reference')).toBeVisible()
  await expect(page.getByRole('button', { name: /color reference/i })).toHaveCount(0)
  const reference = page.locator('[data-brand-reference]')
  await expect(reference.getByText(source.brand.colors.coral['500'], { exact: true })).toBeVisible()
  await expect(reference.getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'primary', exact: true }) })).toContainText(source.theme.ui.colors.primary)
  await page.goto('/docs/guide/typography')
  await expect(page.locator('[data-brand-reference]')).toContainText(source.brand.typography.sans)
})

for (const template of ['docs', 'landing']) {
  test('host renders the ' + template + ' integration with its configured theme', async ({ page }) => {
    await page.goto('/studio?browse=true&view=' + template + '&mode=dark')
    const preview = page.frameLocator('iframe[title="Draft brand preview"]')
    await expect(preview.getByRole('heading', { level: 1 }).first()).toBeVisible({ timeout: 30000 })
    await expect(preview.locator('html')).toHaveClass(/dark/)
    await expect.poll(() => preview.locator('body').evaluate((el, token) => {
      const sample = document.createElement('span')
      sample.style.backgroundColor = token
      el.append(sample)
      const expected = getComputedStyle(sample).backgroundColor
      sample.remove()
      return expected !== 'rgba(0, 0, 0, 0)' && getComputedStyle(el).backgroundColor === expected
    }, source.theme.cssVariables.dark['--ui-bg'])).toBe(true)
    expect(await preview.locator('html').evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
  })
}

test('the homepage opens the workspace and production has no source writer', async ({ page, request }) => {
  await page.goto('/')
  await page.locator('#action').getByRole('link', { name: 'Open Brand Studio' }).click()
  await expect(page).toHaveURL(/\/\?studio=true/)
  const dialog = page.getByRole('dialog', { name: 'Brand Studio' })
  await expect(dialog).toBeVisible({ timeout: 30000 })
  const workspace = dialog.frameLocator('iframe')
  await expect(workspace.getByRole('main', { name: 'Brand Studio' })).toBeVisible()
  await workspace.getByRole('button', { name: 'Close Brand Studio' }).click()
  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/\/$/)
  expect((await request.get('/api/id-studio/source')).status()).toBe(404)
})

test('component JSON highlights and copies the explicit Studio settings', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/docs/guide/styles')
  await page.getByRole('button', { name: 'theme overrides' }).click()
  const details = page.locator('main details')
  const entries = Object.entries(source.theme.ui).filter(([key]) => !['colors', 'icons'].includes(key))
  await expect(details).toHaveCount(entries.length)
  for (const [index, [name, value]] of entries.entries()) {
    const row = details.nth(index)
    const label = row.locator('summary')
    await expect(label).toHaveText(name)
    await label.click()
    const code = row.locator('pre code')
    expect(JSON.parse(await code.textContent() || '')).toEqual(value)
    const colors = await code.locator('span').evaluateAll(nodes =>
      new Set(nodes.filter(el => el.textContent?.trim()).map(el => getComputedStyle(el).color)).size
    )
    expect(colors).toBeGreaterThan(1)
    await row.getByRole('button', { name: /copy/i }).click()
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await code.textContent())
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    await label.click()
  }
})

test('the guide keeps the selected template, syncs embedded mode and reuses the studio', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  const loads: string[] = []
  page.on('request', (request) => {
    if (request.resourceType() === 'document' && new URL(request.url()).pathname === '/studio') loads.push(request.url())
  })
  await page.goto('/')
  const section = page.locator('#action')
  const launch = section.getByRole('link', { name: 'Open Brand Studio' })
  const dialog = page.getByRole('dialog', { name: 'Brand Studio' })
  const studio = dialog.frameLocator('iframe')
  await section.getByRole('button', { name: 'Templates' }).click()
  await page.getByRole('button', { name: 'Landing', exact: true }).click()
  await launch.click()
  await expect(dialog).toBeVisible({ timeout: 30000 })
  await expect(studio.getByRole('button', { name: 'Templates' })).toContainText('Landing')
  await studio.getByRole('tab', { name: 'Dark', exact: true }).click()
  await expect(studio.locator('html')).toHaveClass(/dark/)
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.goBack()
  await expect(dialog).toBeHidden()
  await launch.click()
  await expect(studio.locator('html')).toHaveClass(/dark/)
  await expect(dialog).toBeVisible()
  expect(loads).toHaveLength(1)
})

test('Studio charts retain their data when changing presets', async ({ page }) => {
  await page.goto('/')
  await page.locator('#action').getByRole('link', { name: 'Open Brand Studio' }).click()
  const studio = page.getByRole('dialog', { name: 'Brand Studio' }).frameLocator('iframe')
  const picker = studio.getByRole('button', { name: 'Brand picker' })
  const visitors = studio.getByRole('img', { name: 'Visitors per day' })
  const goal = studio.getByRole('img', { name: 'Investment goal progress' })
  const gallery = studio.locator('.component-gallery')
  const tooltip = (name: string) => studio.getByRole('tooltip', { name, exact: true })
  const primary = () => gallery.evaluate(el => getComputedStyle(el).getPropertyValue('--ui-primary'))

  // On narrow screens the virtual gallery mounts each example on demand.
  async function reveal(chart: typeof visitors) {
    await expect.poll(async () => {
      if (await chart.isVisible()) return true
      await gallery.evaluate(el => el.scrollBy(0, el.clientHeight / 2))
      return false
    }, { intervals: [150] }).toBe(true)
  }

  async function checkData() {
    await gallery.evaluate(el => el.scrollTo(0, 0))
    await reveal(visitors)
    await visitors.press('Home')
    await expect(tooltip('Mon, Visitors 40')).toBeAttached()
    await visitors.press('End')
    await expect(tooltip('Sun, Visitors 72')).toBeAttached()
    await visitors.blur()
    await reveal(goal)
    await goal.press('ArrowRight')
    await expect(tooltip('Invested 24,000')).toBeAttached()
    await goal.press('ArrowLeft')
    await expect(tooltip('Remaining 6,000')).toBeAttached()
    await goal.blur()
  }

  await expect(picker).toHaveText('happydesigns')
  await checkData()
  const original = await primary()
  await picker.click()
  await studio.getByRole('menuitem').filter({ hasText: 'Nuxt UI' }).first().click()
  await expect(picker).toHaveText('Nuxt UI')
  await expect.poll(primary).not.toBe(original)
  await checkData()
})

test('a cold studio keeps the original gallery in place until the editor is ready', async ({ page }) => {
  let resume!: () => void
  const paused = new Promise<void>((resolve) => {
    resume = resolve
  })
  await page.route('**/studio?embed=true*', async (route) => {
    await paused
    await route.continue()
  })
  await page.setViewportSize({ width: 500, height: 844 })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const launch = page.locator('#action').getByRole('link', { name: 'Open Brand Studio' })
  await launch.scrollIntoViewIfNeeded()
  const gallery = page.locator('#action [data-showcase-components]')
  const dialog = page.getByRole('dialog', { name: 'Brand Studio' })
  try {
    await expect(gallery).toBeVisible()
    const before = await gallery.boundingBox()
    await launch.click()
    await expect(page.getByRole('button', { name: 'Cancel', exact: true }).last()).toBeVisible()
    await expect(dialog).toBeHidden()
    expect(await gallery.boundingBox()).toEqual(before)
  } finally {
    resume()
  }
  await expect(dialog).toBeVisible()
  const studio = dialog.frameLocator('iframe')
  const tabs = await studio.locator('.template-switcher').boundingBox()
  const canvas = await studio.locator('.studio-canvas').boundingBox()
  expect(tabs!.x).toBe(canvas!.x)
  expect(tabs!.width).toBe(canvas!.width)
})

test('fullscreen components use the existing workspace without another app boot', async ({ page }) => {
  const requests: string[] = []
  page.on('request', (request) => {
    if (request.resourceType() === 'document' && new URL(request.url()).pathname === '/studio/preview') requests.push(request.url())
  })
  await page.goto('/')
  const launch = page.locator('#action').getByRole('link', { name: 'Open Brand Studio' })
  await launch.click()
  const studio = page.getByRole('dialog', { name: 'Brand Studio' }).frameLocator('iframe')
  const field = studio.locator('[data-studio-gallery] input[type=email]').first()
  await expect(page.locator('#action [data-showcase-components]')).toHaveCount(1)
  await field.fill('draft@example.test')
  const logo = studio.getByRole('button', { name: 'Minimize Brand Studio' })
  await logo.locator('svg:visible').click()
  await expect(page.getByRole('dialog', { name: 'Brand Studio' })).toBeHidden()
  await expect(launch).toBeInViewport()
  await launch.click()
  await expect(field).toHaveValue('draft@example.test')
  await expect(studio.locator('iframe[title="Draft brand preview"]')).toHaveCount(0)
  await logo.focus()
  await logo.press('Enter')
  await expect(launch).toBeInViewport()
  await expect(page.getByRole('dialog', { name: 'Brand Studio' })).toBeHidden()
  expect(requests).toEqual([])
})

test('template controls stay available while the isolated template loads', async ({ page }) => {
  let resume!: () => void
  const paused = new Promise<void>((resolve) => {
    resume = resolve
  })
  await page.route('**/studio/preview?frame=draft*', async (route) => {
    await paused
    await route.continue()
  })
  await page.goto('/')
  const preview = page.waitForRequest('**/studio/preview?frame=draft*')
  await page.locator('#action').getByRole('link', { name: 'Open Brand Studio' }).click()
  const shell = page.getByRole('dialog', { name: 'Brand Studio' }).frameLocator('iframe')
  await shell.getByRole('button', { name: 'Templates' }).click()
  await shell.getByRole('button', { name: 'Landing', exact: true }).click()
  const studio = page.getByRole('dialog', { name: 'Brand Studio' }).frameLocator('iframe')
  try {
    await preview
    await expect(studio.getByRole('button', { name: 'Close Brand Studio' })).toBeVisible()
    await expect(studio.getByRole('button', { name: 'Brand picker' })).toBeEnabled()
  } finally {
    resume()
  }
  await expect(studio.frameLocator('iframe[title="Draft brand preview"]').getByRole('heading').first()).toBeVisible()
})

test('a failed studio request offers a retry without leaving the guide', async ({ page }) => {
  await page.route('**/studio?embed=true*', route => route.fulfill({ status: 503, body: 'Unavailable' }))
  await page.goto('/')
  await page.locator('#action').getByRole('link', { name: 'Open Brand Studio' }).click()
  const retry = page.getByRole('button', { name: 'Retry', exact: true })
  await expect(retry).toBeVisible({ timeout: 8000 })
  await page.unroute('**/studio?embed=true*')
  await retry.click()
  await expect(page.getByRole('dialog', { name: 'Brand Studio' })).toBeVisible()
  await expect(page.locator('iframe[title="Brand Studio workspace"]')).toHaveCount(1)
})

test('saved drafts follow the guide without shadowing either original', async ({ page }) => {
  await page.addInitScript((baseline) => {
    if (window !== top) return
    const draft = structuredClone(baseline)
    draft.theme.ui.colors.primary = 'petrol'
    draft.theme.ui.colors.neutral = 'slate'
    draft.theme.typography.sans = 'Georgia, serif'
    Object.assign(draft.theme.cssVariables.light, { '--ui-radius': '0rem' })
    Object.assign(draft.theme.cssVariables.dark, { '--ui-radius': '0rem' })
    localStorage.setItem('id-studio:1:@happydesigns/brand:active', 'local-test')
    localStorage.setItem('id-studio:project:2:local-test', JSON.stringify({
      baseline, draft, id: 'local-test', catalogKey: '@happydesigns/brand::host', updatedAt: Date.now()
    }))
  }, source)
  await page.goto('/')
  const root = page.locator('html')
  const launch = page.locator('#action').getByRole('link', { name: 'Open Brand Studio' })
  const studio = page.getByRole('dialog', { name: 'Brand Studio' }).frameLocator('iframe')
  const picker = studio.getByRole('button', { name: 'Brand picker' })
  const draft = studio.locator('[data-studio-gallery]')
  const radius = () => root.evaluate(el => getComputedStyle(el).getPropertyValue('--ui-radius'))
  const floating = page.getByRole('group', { name: 'Guide theme' })
  await expect(floating).toContainText('Draft 1')
  await launch.click()
  await expect(picker).toHaveText('Draft 1 · happydesigns')
  await expect(studio.locator('html')).toHaveAttribute('data-guide-sand', 'false')
  await expect(studio.locator('html')).toHaveAttribute('data-guide-coral', 'false')
  await expect(studio.getByRole('button', { name: 'Preview on home' })).toHaveCount(0)
  await studio.getByRole('button', { name: 'Close Brand Studio' }).click()
  await expect.poll(radius).toBe('0rem')
  await expect(floating).toContainText('Draft 1')
  const title = page.locator('.guide-hero h1')
  const originalDot = rgb(source.brand.colors.coral[400])
  const accent = 'rgb(19, 143, 162)'
  const dot = title.locator('span')
  await expect(dot).toHaveCSS('color', accent)
  await expect(page.locator('.guide-hero > svg:visible g path').first()).toHaveCSS('fill', accent)
  await expect(page.locator('#action h2 span')).toHaveCSS('color', accent)
  await expect(title).toHaveCSS('font-family', /Georgia/)
  await expect(page.locator('footer p').first()).toHaveCSS('font-family', /Georgia/)
  await expect(page.locator('footer')).toHaveCSS('background-color', await page.locator('#get-started').evaluate(el => getComputedStyle(el).backgroundColor))
  await floating.getByRole('button', { name: 'Restore original theme' }).click()
  await expect(floating).toContainText('happydesigns')
  await expect.poll(radius).not.toBe('0rem')
  await expect(dot).toHaveCSS('color', originalDot)
  await expect(title).toHaveCSS('font-family', /Bricolage/)
  await page.locator('#action').getByRole('button', { name: /Choose theme/ }).click()
  await page.getByRole('menuitemcheckbox', { name: /Draft 1/ }).click()
  await expect.poll(radius).toBe('0rem')
  await floating.getByRole('button', { name: 'Restore original theme' }).click()
  await expect(floating).toContainText('happydesigns')
  await launch.click()
  await picker.click()
  await studio.getByRole('menuitem').filter({ hasText: 'Nuxt UI' }).first().click()
  await expect(picker).toHaveText('Nuxt UI')
  const input = draft.locator('input[type=email]').first()
  await expect.poll(() => input.evaluate((el) => {
    const field = getComputedStyle(el)
    const html = getComputedStyle(el.ownerDocument.documentElement)
    return field.getPropertyValue('--ui-border-accented') === html.getPropertyValue('--ui-border-accented')
      && html.getPropertyValue('--ui-color-neutral-600') !== html.getPropertyValue('--color-sand-600')
  })).toBe(true)
  await picker.click()
  await studio.getByRole('menuitem').filter({ hasText: 'happydesigns' }).filter({ hasText: 'Original' }).click()
  await expect(picker).toHaveText('happydesigns')
  await expect(studio.locator('html')).toHaveAttribute('data-guide-sand', 'true')
  await picker.click()
  await studio.getByRole('menuitem').filter({ hasText: 'Draft 1 · happydesigns' }).click()
  await expect(picker).toContainText('Draft')
  await expect.poll(() => draft.evaluate(el => getComputedStyle(el).getPropertyValue('--ui-radius'))).toBe('0rem')
})

test('theme picker, fullscreen and documentation share one selection', async ({ page }) => {
  await page.goto('/')
  const section = page.locator('#action')
  const launch = section.getByRole('link', { name: 'Open Brand Studio' })
  const toolbar = section.getByRole('button', { name: /Choose theme/ })
  const floating = page.getByRole('group', { name: 'Guide theme' })
  const studio = page.getByRole('dialog', { name: 'Brand Studio' }).frameLocator('iframe')
  await expect(floating).toHaveCount(0)
  await toolbar.click()
  await page.getByRole('menuitemcheckbox', { name: 'Nuxt UI' }).click()
  await expect(floating).toContainText('Nuxt UI')
  await launch.click()
  const picker = studio.getByRole('button', { name: 'Brand picker' })
  await expect(picker).toHaveText('Nuxt UI')
  await expect(studio.locator('.studio-brand svg:visible')).toHaveCount(1)
  const switcher = studio.getByRole('group', { name: 'Preview type' })
  const tabs = await switcher.boundingBox()
  expect(tabs!.x + tabs!.width / 2).toBeCloseTo(page.viewportSize()!.width / 2, 0)
  const templates = switcher.getByRole('button', { name: 'Templates' })
  await expect(templates).toHaveCSS('justify-content', 'center')
  await expect(templates.locator('[data-slot="trailingIcon"]')).toHaveCSS('margin-inline-start', '0px')
  const swatch = () => picker.evaluate(el => getComputedStyle(el, '::before').backgroundColor)
  const nuxtPrimary = await swatch()
  expect(nuxtPrimary).not.toBe('rgba(0, 0, 0, 0)')
  if (page.viewportSize()!.width < 640) {
    const canvas = studio.locator('.studio-canvas')
    await expect(canvas).toBeVisible()
    const bounds = await canvas.boundingBox()
    expect(bounds!.x).toBe(16)
    expect(bounds!.width).toBe(page.viewportSize()!.width - 32)
  }
  await picker.click()
  await studio.getByRole('menuitem').filter({ hasText: 'happydesigns' }).first().click()
  await expect.poll(swatch).not.toBe(nuxtPrimary)
  await studio.getByRole('button', { name: 'Close Brand Studio' }).click()
  await expect(toolbar).toHaveAccessibleName(/happydesigns/)
  await expect(floating).toContainText('happydesigns')
  await launch.click()
  await picker.click()
  await studio.getByRole('menuitem').filter({ hasText: 'Nuxt UI' }).first().click()
  await expect(picker).toHaveText('Nuxt UI')
  await page.goBack()
  await expect(floating).toContainText('Nuxt UI')
  await page.locator('#get-started').getByRole('link', { name: 'Install the Nuxt layer' }).click()
  await expect(page).toHaveURL(/guide\/installation/)
  await expect(floating).toContainText('Nuxt UI')
  await page.reload()
  await expect(floating).toContainText('Nuxt UI')
  await expect(page.locator('html')).toHaveAttribute('data-guide-sand', 'false')
  await floating.getByRole('button', { name: 'Restore original theme' }).click()
  await expect(floating).toContainText('happydesigns')
  await expect(page.locator('html')).toHaveAttribute('data-guide-sand', 'true')
})

test('draft toolbar shares one surface and preserves a visible desktop separator', async ({ page }) => {
  // A saved icon pack must not leave a blank mode button while other
  // draft icons are still being requested.
  await page.route('**/api/_nuxt_icon/bi.json*', request => request.abort())
  await page.addInitScript((baseline) => {
    if (window !== top) return
    const draft = structuredClone(baseline)
    Object.assign(draft.theme.ui, { icons: { light: 'i-bi-sun', dark: 'i-bi-moon' } })
    Object.assign(draft.theme.ui.button.defaultVariants, { variant: 'subtle' })
    Object.assign(draft.theme.ui.colors, { neutral: 'slate', primary: 'teal' })
    Object.assign(draft.theme.cssVariables.light, { '--ui-radius': '0.5rem' })
    Object.assign(draft.theme.cssVariables.dark, { '--ui-radius': '0rem' })
    Object.assign(draft.theme.typography, { display: 'Georgia, serif' })
    Object.assign(draft.brand.typography, { display: 'Georgia, serif' })
    localStorage.setItem('id-studio:1:@happydesigns/brand:active', 'test-toolbar')
    localStorage.setItem('id-studio:project:2:test-toolbar', JSON.stringify({
      baseline, draft, id: 'test-toolbar', updatedAt: Date.now()
    }))
  }, source)
  await page.goto('/')
  const section = page.locator('#action')
  const theme = section.getByRole('button', { name: /Choose theme, Draft/ })
  const views = section.getByRole('group', { name: 'Preview type' })
  const open = section.getByRole('link', { name: 'Open Brand Studio' })
  await expect(theme).toBeVisible()
  for (const colorScheme of ['dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme })
    await expect(page.locator('html')).toHaveClass(new RegExp(colorScheme))
    const mode = page.locator('header').getByRole('button', { name: /Switch to .* mode/i })
    await expect(theme).toBeVisible()
    const glyph = colorScheme === 'dark' ? 'moon' : 'sun'
    const visibleIcon = mode.locator('[class*="bi:' + glyph + '"]')
    await expect(visibleIcon).toBeVisible()
    await expect(visibleIcon).not.toHaveCSS('mask-image', 'none')
    await expect(mode).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    await expect(mode).toHaveCSS('box-shadow', 'none')
    const background = await section.evaluate(el => getComputedStyle(el).backgroundColor)
    const sample = await views.evaluate((el) => {
      const style = getComputedStyle(el)
      return [style.backgroundColor, style.borderRadius, style.boxShadow] as const
    })
    expect(sample[0]).not.toBe(background)
    expect(sample[2]).not.toBe('none')
    for (const item of [theme, open]) {
      await expect(item).toHaveCSS('background-color', sample[0])
      await expect(item).toHaveCSS('border-radius', sample[1])
      await expect(item).toHaveCSS('box-shadow', sample[2])
    }
    const selected = views.getByRole('button', { name: 'Components' })
    if (colorScheme === 'dark') {
      await expect(views).toHaveCSS('border-radius', '0px')
      await expect(selected).toHaveCSS('border-radius', '0px')
    } else {
      await expect(views).not.toHaveCSS('border-radius', '0px')
      await expect(selected).not.toHaveCSS('border-radius', '0px')
    }
    if (page.viewportSize()!.width < 640) {
      const panel = page.locator('footer .guide-footer-panel')
      await expect(panel).toHaveCSS('border-left-color', 'rgba(0, 0, 0, 0)')
      await expect(panel).toHaveCSS('border-right-color', 'rgba(0, 0, 0, 0)')
    }
    if (page.viewportSize()!.width > 800) {
      const line = section.locator('.showcase-toolbar [data-slot="border"]')
      await expect(line).toBeVisible()
      await expect(line).not.toHaveCSS('border-top-color', background)
    }
  }
  await page.goto('/docs/guide/styles')
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('font-family', /Georgia/)
  const dot = page.getByText('Rename project.', { exact: true }).locator('span')
  await expect(dot).toHaveCSS('color', await page.locator('html').evaluate((el) => {
    const sample = document.createElement('span')
    sample.style.color = 'var(--guide-dot)'
    el.appendChild(sample)
    const color = getComputedStyle(sample).color
    sample.remove()
    return color
  }))
})

test('the randomizer tooltip shows the guide shortcut', async ({ page, isMobile }) => {
  await page.goto('/')
  await page.locator('#action').getByRole('link', { name: 'Open Brand Studio' }).click()
  const studio = page.getByRole('dialog', { name: 'Brand Studio' }).frameLocator('iframe')
  const dice = studio.getByRole('button', { name: /^Randomize / })
  await expect(dice).toHaveAttribute('aria-keyshortcuts', 'Alt+R Alt+Shift+R')
  if (isMobile) return
  await dice.hover()
  const tooltip = studio.locator('[data-slot="content"]:has(> [data-slot="kbds"])')
  await expect(tooltip).toContainText('Randomize ')
  await expect(tooltip.locator('kbd')).toHaveText([/Alt|⌥/, 'R'])
})

test('guide shortcuts roll a saved draft, toggle Studio and return to the original', async ({ page }) => {
  await page.goto('/docs/guide/overview')
  const host = page.locator('header').getByRole('button', { name: /Switch to/ }).first()
  await expect(host).toBeVisible()
  const draft = page.getByRole('group', { name: 'Guide theme' })
  const shortcut = (key: string) => page.keyboard.press('Alt+Shift+' + key)
  const studio = page.getByRole('dialog', { name: 'Brand Studio' })
  const workspace = studio.frameLocator('iframe')
  const picker = workspace.getByRole('button', { name: 'Brand picker' })
  const accent = () => page.locator('html').evaluate(el => getComputedStyle(el).getPropertyValue('--ui-primary'))
  const original = await accent()
  await page.keyboard.press('r')
  await expect(draft).toHaveCount(0)
  await page.keyboard.press('Alt+KeyR')
  await expect(draft).toContainText('Draft 1', { timeout: 20000 })
  await expect(studio).toHaveCount(0)
  const first = await accent()
  expect(first).not.toBe(original)
  await shortcut('KeyS')
  await expect(picker).toContainText('Draft 1')
  await shortcut('KeyR')
  await shortcut('KeyS')
  await expect(draft).toContainText('Draft 1')
  await expect.poll(accent).not.toBe(first)
  await shortcut('Digit0')
  await expect(draft).toContainText('happydesigns')
  await expect.poll(accent).toBe(original)
  await shortcut('KeyS')
  await expect(picker).toHaveText('happydesigns')
  await picker.click()
  await expect(workspace.getByRole('menuitem').filter({ hasText: 'Draft 1' })).toBeVisible()
  await shortcut('KeyS')
  await expect(studio).toBeVisible()
})

test('the integrated color mode follows Studio, including system preference', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  const dialog = page.getByRole('dialog', { name: 'Brand Studio' })
  const frame = dialog.frameLocator('iframe')
  const mode = (name: string) => frame.getByRole('tab', { name, exact: true })
  const preference = () => page.evaluate(() => localStorage.getItem('nuxt-color-mode'))
  await page.getByRole('link', { name: 'Open Brand Studio' }).click()
  await expect(mode('System')).toHaveAttribute('aria-selected', 'true', { timeout: 20000 })
  await mode('Dark').click()
  await expect.poll(preference).toBe('dark')
  await frame.getByRole('button', { name: 'Close Brand Studio' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.reload()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.getByRole('link', { name: 'Open Brand Studio' }).click()
  await expect(mode('Dark')).toHaveAttribute('aria-selected', 'true', { timeout: 20000 })
  await mode('Light').click()
  await expect.poll(preference).toBe('light')
  await mode('System').click()
  await expect.poll(preference).toBe('system')
  await page.keyboard.press('Alt+Shift+KeyS')
  await expect(dialog).toHaveCount(0)
  await expect(page.locator('html')).toHaveClass(/light/)
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveClass(/dark/)
  await expect.poll(preference).toBe('system')
})

for (const selection of ['draft', 'nuxt-ui'] as const) {
  test('first paint restores ' + selection + ' before the app loads', async ({ page }) => {
    const path = selection === 'draft' ? '/' : '/docs/guide/overview'
    const active = 'id-studio:1:@happydesigns/brand:active'
    await page.emulateMedia({ colorScheme: selection === 'draft' ? 'light' : 'dark' })
    await page.goto('/docs/guide/colors')
    await page.evaluate(({ baseline, selection, active }) => {
      if (selection === 'draft') {
        const draft = structuredClone(baseline)
        Object.assign(draft.theme.ui.colors, { primary: 'teal', neutral: 'slate' })
        draft.theme.typography.sans = 'Georgia, serif'
        Object.assign(draft.theme.cssVariables.light, { '--ui-radius': '0rem' })
        localStorage.setItem('id-studio:project:2:paint', JSON.stringify({
          id: 'paint', draft, baseline, updatedAt: Date.now()
        }))
      }
      localStorage.setItem(active, selection === 'draft' ? 'paint' : 'catalog:nuxt-ui')
    }, { baseline: source, selection, active })

    let resume!: () => void
    const paused = new Promise<void>((resolve) => {
      resume = resolve
    })
    await page.route(/\/_nuxt\/.*\.js(?:\?|$)/, async (request) => {
      await paused
      await request.continue()
    })
    const snapshot = () => page.evaluate(() => {
      const root = getComputedStyle(document.documentElement)
      const heading = document.querySelector('main h1')!
      const dot = heading.querySelector('span')
      return {
        paper: getComputedStyle(document.body).backgroundColor,
        text: getComputedStyle(document.body).color,
        primary: root.getPropertyValue('--ui-primary'),
        radius: root.getPropertyValue('--ui-radius'),
        font: getComputedStyle(heading).fontFamily,
        accent: dot && getComputedStyle(dot).color
      }
    })
    let first
    try {
      await page.goto(path, { waitUntil: 'commit' })
      await expect(page.locator('main h1')).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute('data-guide-sand', 'false')
      await expect(page.locator('#guide-first-paint')).toHaveCount(1)
      first = await snapshot()
      expect(first.radius).toBe(selection === 'draft' ? '0rem' : '0.25rem')
    } finally {
      resume()
    }
    const picker = page.getByRole('group', { name: 'Guide theme' })
    await expect(picker).toBeVisible()
    await expect(page.locator('#guide-first-paint')).toHaveCount(0)
    expect(await snapshot()).toEqual(first)
    await picker.getByRole('button', { name: 'Restore original theme' }).click()
    await expect.poll(() => page.evaluate(key => localStorage.getItem(key), active)).toBe('catalog:host')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-guide-sand', 'true')
    if (selection === 'draft') expect(await page.evaluate(() => localStorage.getItem('id-studio:project:2:paint'))).toBeTruthy()
  })
}

test('theme controls stay open on the original until explicitly closed', async ({ page }) => {
  const inline = page.locator('#action').getByRole('button', { name: /Choose theme/ })
  const bar = page.getByRole('group', { name: 'Guide theme' })
  const floating = bar.getByRole('button', { name: /Choose theme/ })
  const nuxtOption = page.getByRole('menuitemcheckbox', { name: 'Nuxt UI' })
  await page.goto('/#action')
  await expect(bar).toHaveCount(0)
  await inline.click()
  await nuxtOption.click()
  await floating.click()
  await page.getByRole('menuitemcheckbox', { name: 'happydesigns', exact: true }).click()
  await expect(floating).toHaveAccessibleName('Choose theme, happydesigns')
  await page.goto('/docs/guide/installation')
  await page.reload()
  await expect(floating).toHaveAccessibleName('Choose theme, happydesigns')
  await floating.click()
  await nuxtOption.click()
  await bar.getByRole('button', { name: 'Close theme controls' }).press('Enter')
  await expect(bar).toHaveCount(0)
  await page.goto('/#action')
  await expect(inline).toHaveAccessibleName('Choose theme, Nuxt UI')
  await expect(bar).toHaveCount(0)
  await inline.click()
  await nuxtOption.click()
  await expect(floating).toHaveAccessibleName('Choose theme, Nuxt UI')
})

test('floating theme controls align and leave the footer clear', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/#action')
  await page.locator('#action').getByRole('button', { name: /Choose theme/ }).click()
  await page.getByRole('menuitemcheckbox', { name: 'Nuxt UI' }).click()
  const controls = page.getByRole('group', { name: 'Guide theme' })
  const closeControls = controls.getByRole('button', { name: 'Close theme controls' })
  await expect(closeControls).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  const geometry = await controls.evaluate((group) => {
    const style = getComputedStyle(group)
    const rect = group.getBoundingClientRect()
    const buttons = Array.from(group.querySelectorAll('button'))
    const [first, mid, last] = buttons.map(button => button.getBoundingClientRect())
    const icon = buttons[2]!.querySelector('[data-slot="leadingIcon"]')!.getBoundingClientRect()
    return {
      radii: [style.borderTopLeftRadius, ...buttons.map(button => getComputedStyle(button).borderTopLeftRadius)],
      spacing: [first!.left - rect.left - group.clientLeft, rect.right - last!.right - group.clientLeft,
        mid!.top - rect.top - group.clientTop, rect.bottom - mid!.bottom - group.clientTop,
        mid!.left - first!.right, last!.left - mid!.right],
      square: last!.width === last!.height && last!.height === mid!.height,
      offset: [icon.left + icon.right - last!.left - last!.right, icon.top + icon.bottom - last!.top - last!.bottom]
    }
  })
  expect(geometry.radii).toEqual(['8px', '6px', '6px', '6px'])
  for (const gap of geometry.spacing) expect(gap).toBeCloseTo(4, 1)
  expect(geometry.square).toBe(true)
  expect(geometry.offset).toEqual([0, 0])
  const footer = page.getByRole('contentinfo')
  await expect(footer).toHaveCSS('background-color', await page.locator('#get-started').evaluate(el => getComputedStyle(el).backgroundColor))
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
  const end = await footer.getByText(/Copyright ©/).evaluate((el) => {
    const range = document.createRange()
    range.selectNodeContents(el)
    const { bottom, right } = range.getBoundingClientRect()
    return { bottom, right, height: el.getBoundingClientRect().height }
  })
  const bar = await controls.evaluate(el => el.getBoundingClientRect().toJSON())
  if (await page.evaluate(() => matchMedia('(min-width: 64rem)').matches)) {
    expect(end.height).toBeLessThanOrEqual(66)
    expect(end.right).toBeLessThan(bar.left)
  } else {
    expect(end.bottom).toBeLessThan(bar.top)
  }
  await controls.getByRole('button', { name: 'Restore original theme' }).click()
  await expect(controls).toContainText('happydesigns')
})

test('happydesigns keeps the signature and switches the form roles across modes', async ({ page }) => {
  const lightError = rgb(source.brand.colors.rose[500])
  const darkError = rgb(source.brand.colors.rose[400])
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/#action')
  const section = page.locator('#action')
  await expect(page.locator('.guide-hero h1 [class*="guide-dot"]').first()).toHaveCSS('color', rgb(source.brand.colors.coral[400]))
  await section.getByRole('link', { name: 'Open Brand Studio' }).click()
  const studio = page.getByRole('dialog', { name: 'Brand Studio' }).frameLocator('iframe')
  await expect(studio.getByRole('button', { name: 'Brand picker' })).toHaveText('happydesigns')
  await studio.getByRole('button', { name: 'Close Brand Studio' }).click()
  await expect(page.getByRole('dialog', { name: 'Brand Studio' })).toBeHidden()
  await page.goto('/docs/guide/styles')
  await page.reload()
  const field = page.getByRole('textbox', { name: 'Project name' })
  const save = page.getByRole('button', { name: 'Save changes' })
  await expect(save).toBeDisabled()
  await field.fill('')
  await save.click()
  const message = page.getByText('Enter a project name before saving.')
  const expectRoleShade = (stop: 400 | 500) => expect.poll(() => page.evaluate((shade) => {
    const css = getComputedStyle(document.documentElement)
    return ['primary', 'secondary', 'success', 'info', 'warning', 'error'].filter((role) => {
      const value = css.getPropertyValue('--ui-' + role).trim().toLowerCase()
      const mapped = css.getPropertyValue('--ui-color-' + role + '-' + shade).trim().toLowerCase()
      return !value || value !== mapped
    })
  }, stop)).toEqual([])
  await expectRoleShade(500)
  await expect(message).toHaveCSS('color', lightError)
  await page.emulateMedia({ colorScheme: 'dark' })
  await expectRoleShade(400)
  await expect(message).toHaveCSS('color', darkError)
  await expect.poll(() => field.evaluate(el => getComputedStyle(el).boxShadow)).toContain(darkError)
})

test('legacy drafts remap the error palette and keep explicit role overrides', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await page.evaluate((baseline) => {
    const draft = structuredClone(baseline)
    Object.assign(draft.theme.ui.colors, { error: 'blue' })
    Object.assign(draft.theme.cssVariables.dark, { '--ui-error': 'var(--color-rose-400)', '--ui-info': '#abcdef' })
    localStorage.setItem('id-studio:project:2:legacy', JSON.stringify({ id: 'legacy', draft, baseline, updatedAt: Date.now() }))
    localStorage.setItem('id-studio:1:@happydesigns/brand:active', 'legacy')
  }, source)
  await page.goto('/docs/guide/styles')
  await expect(page.getByRole('group', { name: 'Guide theme' })).toBeVisible()
  await expect.poll(() => page.evaluate(() => {
    const css = getComputedStyle(document.documentElement)
    const value = (name: string) => css.getPropertyValue(name).trim().toLowerCase()
    return [value('--ui-error') === value('--color-blue-400'), value('--ui-info')]
  })).toEqual([true, '#abcdef'])
})

test('embedded Studio exports preview roles in the project and preserves editable JSON', async ({ page }) => {
  const draft = structuredClone(source)
  Object.assign(draft.theme.ui.colors, { error: 'blue', neutral: 'slate' })
  draft.theme.cssVariables.dark['--ui-error'] = 'var(--color-rose-400)'
  draft.theme.cssVariables.light['--ui-error'] = 'var(--color-rose-600)'
  draft.theme.cssVariables.dark['--ui-bg'] = '#123456'
  await page.addInitScript(({ baseline, draft }) => {
    if (window !== window.top) return
    localStorage.setItem('id-studio:project:2:legacy', JSON.stringify({ id: 'legacy', baseline, draft, updatedAt: Date.now() }))
    localStorage.setItem('id-studio:1:@happydesigns/brand:active', 'legacy')
  }, { baseline: source, draft })

  await page.goto('/')
  await page.locator('#action').getByRole('link', { name: 'Open Brand Studio' }).click()
  const studio = page.getByRole('dialog', { name: 'Brand Studio' }).frameLocator('iframe')
  await studio.getByRole('button', { name: 'Export', exact: true }).click()
  async function download(format: string) {
    const pending = page.waitForEvent('download')
    await studio.getByRole('button', { name: 'Download ' + format }).click()
    return readFileSync(await (await pending).path())
  }

  expect(JSON.parse((await download('JSON')).toString())).toEqual(draft)
  const files = unzipSync(await download('ZIP'))
  const project = JSON.parse(strFromU8(files['brand.studio.json']!))
  expect(project.theme.ui.colors).toEqual(draft.theme.ui.colors)
  expect(project.theme.cssVariables.dark['--ui-error']).toBe(source.theme.cssVariables.dark['--ui-error'])
  expect(project.theme.cssVariables.light['--ui-error']).toBe(draft.theme.cssVariables.light['--ui-error'])
  expect(project.theme.cssVariables.dark['--ui-bg']).toBe(draft.theme.cssVariables.dark['--ui-bg'])
  expect(project.theme.cssVariables.light).not.toHaveProperty('--ui-bg')
  const css = strFromU8(files['app/assets/css/brand.css']!)
  expect(css).toContain('--ui-error: ' + source.theme.cssVariables.dark['--ui-error'])

  await studio.getByRole('tab', { name: 'Code', exact: true }).click()
  await studio.getByRole('combobox', { name: 'Code format' }).click()
  await studio.getByRole('option', { name: 'CSS', exact: true }).click()
  await expect(studio.getByRole('tabpanel').locator('pre')).toHaveText(css)
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('id-studio:project:2:legacy')!).draft)).toEqual(draft)
})

test('Ember selection follows the new default with a level toolbar', async ({ page }) => {
  const key = 'id-studio:1:@happydesigns/brand:active'
  await page.addInitScript((k) => {
    // The preloaded Studio iframe shares storage and must not undo the migration.
    if (window === window.top && localStorage.getItem(k) === null) localStorage.setItem(k, 'catalog:brand:ember')
  }, key)
  await page.goto('/')
  await expect.poll(() => page.evaluate(k => localStorage.getItem(k), key)).toBe('catalog:host')
  const controls = page.locator('.showcase-toolbar > :is(button, .showcase-picker, a)')
  await expect(controls).toHaveCount(3)
  for (const control of await controls.all()) await expect(control).toHaveCSS('height', '32px')
  await expect(page.locator('.showcase-picker button').first()).toHaveCSS('height', '28px')
})

test('Dune selection follows the host and keeps signature coral separate from UI primary', async ({ page }) => {
  const key = 'id-studio:1:@happydesigns/brand:active'
  await page.addInitScript((k) => {
    // The preloaded Studio iframe shares storage and must not undo the migration.
    if (window === window.top && localStorage.getItem(k) === null) localStorage.setItem(k, 'catalog:brand:dune')
  }, key)
  await page.goto('/docs/guide/colors')
  await expect.poll(() => page.evaluate(k => localStorage.getItem(k), key)).toBe('catalog:host')
  await expect(page.getByRole('figure').first()).toContainText(source.theme.cssVariables.light['--ui-bg-elevated'])
  await expect(page.getByText(`500 · ${source.brand.colors.coral[500]}`)).toBeVisible()
  await page.goto('/')
  const signature = rgb(source.brand.colors.coral[400])
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme })
    const primary = colorScheme === 'light' ? rgb(source.brand.colors.coral[500]) : signature
    await expect(page.locator('.guide-hero svg path').first()).toHaveCSS('fill', signature)
    await expect(page.locator('h1 span').first()).toHaveCSS('color', signature)
    await expect(page.locator('footer a span[class*=ink]').first()).toHaveCSS('color', signature)
    await expect(page.locator('#action [data-selected]').first()).toHaveCSS('background-color', primary)
    const goal = page.locator('#action').getByRole('img', { name: 'Investment goal progress' })
    await expect(goal.locator('path').first()).toHaveCSS('fill', primary)
  }
})

test('Nuxt UI dark footer matches the component panel', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.addInitScript(() => localStorage.setItem('id-studio:1:@happydesigns/brand:active', 'catalog:nuxt-ui'))
  await page.goto('/')
  await expect(page.getByRole('group', { name: 'Guide theme' })).toContainText('Nuxt UI')
  const panel = page.locator('#action [data-showcase-components]').first()
  const color = await panel.evaluate(el => getComputedStyle(el).backgroundColor)
  await expect(page.locator('footer > div > div').first()).toHaveCSS('background-color', color)
  await expect(page.locator('footer')).toHaveCSS('background-color', await page.locator('#get-started').evaluate(el => getComputedStyle(el).backgroundColor))
})

test('floating theme controls stay put through menu open, switch and dismissal', async ({ page }) => {
  await page.goto('/')
  const inline = page.locator('#action').getByRole('button', { name: /Choose theme/ })
  await inline.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await inline.click()
  await page.getByRole('menuitemcheckbox', { name: 'Nuxt UI' }).click()
  const bar = page.getByRole('group', { name: 'Guide theme' })
  const trigger = bar.getByRole('button', { name: /Choose theme/ })
  await expect(trigger).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  const geometry = () => bar.evaluate((el) => {
    const bounds = [el, ...el.querySelectorAll('button')].map((item) => {
      const { x, width } = item.getBoundingClientRect()
      return [x, width]
    })
    return { bounds, viewport: document.documentElement.clientWidth }
  })
  const before = await geometry()
  for (const [button, name] of [[trigger, 'Nuxt UI'], [inline, 'Nuxt UI']] as const) {
    await button.click()
    const option = page.getByRole('menuitemcheckbox', { name, exact: true })
    await expect(option).toBeVisible()
    expect(await geometry()).toEqual(before)
    await option.click()
    await expect(trigger).toHaveAccessibleName('Choose theme, ' + name)
    await expect(option).toBeHidden()
    await page.evaluate(() => document.fonts.ready)
    expect(await geometry()).toEqual(before)
  }
  await trigger.press('Enter')
  await expect(page.getByRole('menuitemcheckbox', { name: 'Nuxt UI' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  expect(await geometry()).toEqual(before)
})

test('retired comparisons fall back to the original and retain the Nuxt UI option', async ({ page }) => {
  const key = 'id-studio:1:@happydesigns/brand:active'
  await page.addInitScript((k) => {
    if (window === top) localStorage.setItem(k, 'catalog:brand:mellow-studio')
  }, key)
  await page.goto('/#action')
  await expect.poll(() => page.evaluate(k => localStorage.getItem(k), key)).toBe('catalog:host')
  const action = page.locator('#action')
  await action.getByRole('button', { name: /Choose theme/ }).click()
  await expect(page.getByRole('menuitemcheckbox')).toHaveText(['happydesigns', 'Nuxt UI'])
  await page.getByRole('menuitemcheckbox', { name: 'Nuxt UI' }).click()
  await action.getByRole('link', { name: 'Open Brand Studio' }).click()
  const studio = page.getByRole('dialog', { name: 'Brand Studio' }).frameLocator('iframe')
  await expect(studio.getByRole('button', { name: 'Brand picker' })).toContainText('Nuxt UI')
  await studio.getByRole('button', { name: 'Close Brand Studio' }).click()
  await page.getByRole('button', { name: 'Restore original theme' }).click()
  const transfer = action.getByRole('button', { name: 'Confirm transfer' }).first()
  await expect(transfer).toHaveCSS('background-color', rgb(source.brand.colors.graphite))
  await expect(transfer).toHaveClass(/disabled:bg-inverted/)
  await expect(action.getByRole('tab', { name: 'Account' }).first()).toHaveCSS('color', rgb(source.brand.colors.coral[500]))
  await page.goto('/docs/guide/colors')
  const reference = page.locator('[data-brand-reference]')
  await expect(reference).toContainText(source.brand.colors.coral[500])
  await expect(reference).toContainText(source.brand.colors.butter[500])
})

test('Linen selection resolves to the new happydesigns default across reloads', async ({ page }) => {
  const key = 'id-studio:1:@happydesigns/brand:active'
  await page.addInitScript((k) => {
    if (window === top && !localStorage.getItem(k)) localStorage.setItem(k, 'catalog:brand:linen')
  }, key)
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/#action')
  const description = page.locator('#get-started [data-slot=description]')
  const roles = () => page.locator('html').evaluate((el) => {
    const css = getComputedStyle(el)
    return ['-dimmed', '-muted', '-toned', '', '-highlighted'].map(suffix =>
      css.getPropertyValue('--ui-text' + suffix).trim().toLowerCase())
  })
  await expect.poll(() => page.evaluate(k => localStorage.getItem(k), key)).toBe('catalog:host')
  await expect.poll(roles).toEqual(['#867e75', '#68615a', '#504a45', '#242423', '#1b1916'])
  await expect(description).toHaveCSS('color', 'rgb(104, 97, 90)')
  await expect(page.locator('#get-started svg[viewBox="0 0 640 320"] path')).toHaveCount(4)
  await page.locator('#action').getByRole('link', { name: 'Open Brand Studio' }).click()
  const studio = page.getByRole('dialog', { name: 'Brand Studio' }).frameLocator('iframe')
  await expect(studio.getByRole('button', { name: 'Brand picker' })).toContainText('happydesigns')
  await studio.getByRole('button', { name: 'Close Brand Studio' }).click()
  await page.reload()
  await expect(page.getByRole('group', { name: 'Guide theme' })).toHaveCount(0)
  await expect(description).toHaveCSS('color', 'rgb(104, 97, 90)')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect.poll(roles).toEqual(['#c6bcb0', '#ddd4ca', '#f0e9e2', '#f5f0ea', '#fdf9f4'])
  await expect(description).toHaveCSS('color', 'rgb(221, 212, 202)')
})

test('Silk becomes the default without changing saved drafts', async ({ page }) => {
  const active = 'id-studio:1:@happydesigns/brand:active'
  const project = 'id-studio:project:2:keep'
  const draft = structuredClone(source)
  draft.theme.label = 'Keep me'
  const saved = JSON.stringify({
    baseline: source, draft, id: 'keep', catalogKey: '@happydesigns/brand::host', updatedAt: Date.now()
  })
  await page.goto('/')
  await page.evaluate(({ active, project, saved }) => {
    localStorage.setItem(active, 'catalog:brand:silk')
    localStorage.setItem(project, saved)
  }, { active, project, saved })
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/docs/guide/installation')
  await expect.poll(() => page.evaluate(key => localStorage.getItem(key), active)).toBe('catalog:host')
  const copy = page.getByRole('button', { name: 'Copy page', exact: true })
  const elevated = await page.evaluate((value) => {
    const sample = document.createElement('span')
    sample.style.backgroundColor = value
    return sample.style.backgroundColor
  }, source.theme.cssVariables.light['--ui-bg-elevated'])
  await expect(copy).toHaveCSS('background-color', elevated)
  await page.reload()
  await expect(copy).toHaveCSS('background-color', elevated)
  expect(await page.evaluate(key => localStorage.getItem(key), project)).toBe(saved)
})

test('standalone studio uses the selected guide wordmark colors', async ({ page }) => {
  await page.goto('/')
  await page.locator('#action').getByRole('button', { name: /Choose theme/ }).click()
  await page.getByRole('menuitemcheckbox', { name: 'Nuxt UI' }).click()
  await expect(page.getByRole('group', { name: 'Guide theme' })).toContainText('Nuxt UI')
  const dot = page.locator('header [data-hd-mark="wordmark"] path').last()
  const accent = await dot.evaluate(el => getComputedStyle(el).fill)
  await page.goto('/studio')
  await expect(dot).toHaveCSS('fill', accent)
})

test('happydesigns uses Plum as its secondary color in both modes', async ({ page }) => {
  await page.goto('/')
  const section = page.locator('#action')
  const secondary = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ui-secondary').trim().toUpperCase())
  await expect.poll(secondary).toBe(source.brand.colors.plum[500])
  await section.getByRole('link', { name: 'Open Brand Studio' }).click()
  const studio = page.getByRole('dialog', { name: 'Brand Studio' }).frameLocator('iframe')
  await expect(studio.getByRole('button', { name: 'Brand picker' })).toHaveText('happydesigns')
  await studio.getByRole('button', { name: 'Close Brand Studio' }).click()
  await expect(page.getByRole('dialog', { name: 'Brand Studio' })).toBeHidden()
  await page.goto('/docs/guide/colors')
  await expect(page.locator('[data-semantic-colors]')).toContainText(source.brand.colors.plum[500])
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.reload()
  await expect.poll(secondary).toBe(source.brand.colors.plum[400])
})

test('surface swatches follow both modes of the selected theme', async ({ page }) => {
  await page.goto('/#action')
  await page.locator('#action').getByRole('button', { name: /Choose theme/ }).click()
  await page.getByRole('menuitemcheckbox', { name: 'Nuxt UI' }).click()
  await expect(page.getByRole('group', { name: 'Guide theme' })).toContainText('Nuxt UI')
  await page.goto('/docs/guide/colors')
  const light = page.getByRole('figure').filter({ hasText: 'light mode' })
  const dark = page.getByRole('figure').filter({ hasText: 'dark mode' })
  await expect(light).toContainText('#F1F5F9')
  await expect(dark).toContainText('#1D293D')
  await expect(light.getByText(/^Elevated\s*#/)).toHaveCSS('background-color', 'rgb(241, 245, 249)')
  await page.getByRole('button', { name: 'Restore original theme' }).click()
  await expect(light).toContainText(source.theme.cssVariables.light['--ui-bg-elevated'])
  await expect(dark).toContainText(source.theme.cssVariables.dark['--ui-bg-elevated'])
})
