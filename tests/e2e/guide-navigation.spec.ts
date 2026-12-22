import { test, expect, rgb } from './fixtures'
import source from '../../src/brand/brand.studio.json' with { type: 'json' }

test('navigation links, local gallery and search use the shared controls', async ({ page }) => {
  await page.goto('/')
  const header = page.getByRole('banner')
  await expect(header.getByRole('link', { name: /Brand Studio/ })).toHaveCount(0)
  const mode = header.getByRole('button', { name: /Switch to/ })
  await expect(mode).toHaveCSS('color', await header.getByRole('button', { name: /Search/ }).evaluate(el => getComputedStyle(el).color))

  const search = header.getByRole('button', { name: /Search/ })
  await search.click()
  await expect(page.getByRole('dialog').getByRole('textbox')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(search).toBeFocused()

  const first = page.locator('#guide nav a').first()
  await expect(first).toHaveCSS('text-decoration-line', 'none')
  await first.focus()
  await page.keyboard.press('Tab')
  await expect(page.locator('#guide nav a').nth(1)).toBeFocused()

  const gallery = page.locator('#action [aria-label="Interactive component examples"]')
  const email = gallery.locator('input[type=email]').first()
  await email.fill('demo@example.com')
  await expect(email).toHaveValue('demo@example.com')
  await expect(gallery.locator('[data-example="prompt"]')).toHaveCount(1)
  expect(await gallery.evaluate(el => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1)
  await expect(page.locator('#action').getByRole('link', { name: 'Open Brand Studio' })).toHaveAttribute('href', '/?studio=true')
})

for (const preference of ['dark', 'light', 'system'] as const) {
  test('Studio keeps ' + preference + ' as the guide preference', async ({ page }) => {
    const os = preference === 'dark' ? 'light' : 'dark'
    const initial = preference === 'system' ? os : preference
    const alternative = initial === 'dark' ? 'light' : 'dark'
    await page.emulateMedia({ colorScheme: os })
    await page.goto('/docs/guide/overview')
    if (preference !== 'system') {
      await page.getByRole('banner').getByRole('button', { name: /Switch to/ }).first().click()
    }

    const stored = () => page.evaluate(() => localStorage.getItem('nuxt-color-mode'))
    const root = page.locator('html')
    await expect.poll(stored).toBe(preference)
    await expect(root).toHaveClass(new RegExp(initial))
    await page.goto('/studio?browse=true')
    const preview = page.frameLocator('iframe[title="Draft brand preview"]').locator('html')
    await expect(page).toHaveURL(/\/studio/)
    await expect(preview).toHaveClass(new RegExp(initial))
    await expect(root).toHaveClass(new RegExp(initial))
    await expect.poll(stored).toBe(preference)

    const modes = page.locator('.studio-toolbar [role=tablist]').filter({ hasText: 'System' })
    await expect(modes).toHaveCSS('border-bottom-width', '0px')
    await expect(modes.locator('[data-slot=indicator]')).toHaveCSS('height', await modes.evaluate(el => getComputedStyle(el).height))
    await page.getByRole('tab', { name: new RegExp('^' + alternative + '$', 'i') }).click()
    await expect(preview).toHaveClass(new RegExp(alternative))
    await expect(page).toHaveURL(new RegExp('mode=' + alternative))
    await page.reload()
    await expect(preview).toHaveClass(new RegExp(alternative))
    await expect.poll(stored).toBe(preference)
    await page.goBack()
    await expect(page).toHaveURL(/\/docs\/guide\/overview/)
    await expect(root).toHaveClass(new RegExp(initial))
    await expect.poll(stored).toBe(preference)
  })
}

test('a single studio action fits the compact toolbar', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const section = page.locator('#action')
  for (const width of [320, 390, 415, 416, 523, 639, 640, 700, 701, 1280]) {
    await page.setViewportSize({ width, height: 850 })
    await expect(section.getByRole('link', { name: 'Install the Nuxt layer' })).toHaveCount(0)
    await expect(section.getByRole('link', { name: 'Open Brand Studio' })).toHaveCount(1)
    const views = section.getByRole('group', { name: 'Preview type' })
    const picker = await views.boundingBox()
    const components = await views.getByRole('button', { name: 'Components' }).boundingBox()
    const templates = await views.getByRole('button', { name: 'Templates' }).boundingBox()
    expect(templates!.x - components!.x - components!.width).toBeCloseTo(4, 1)
    const expand = await section.getByRole('link', { name: 'Open Brand Studio' }).boundingBox()
    const icon = await section.getByRole('link', { name: 'Open Brand Studio' }).locator('[data-slot=leadingIcon]').boundingBox()
    const theme = await section.getByRole('button', { name: /Choose theme/ }).boundingBox()
    const line = section.locator('.showcase-toolbar [data-slot="border"]')
    if (width < 640) expect(picker!.x - theme!.x - theme!.width).toBeLessThanOrEqual(8)
    if (width >= 416) {
      await expect(line).toBeVisible()
      const rule = await line.boundingBox()
      expect(rule!.x).toBeGreaterThan(picker!.x + picker!.width)
      expect(rule!.x + rule!.width).toBeLessThan(expand!.x)
    }
    expect(picker!.width).toBeLessThanOrEqual(272)
    expect(picker!.height).toBe(expand!.height)
    if (width < 640) expect(expand!.width).toBe(32)
    expect(expand!.height).toBe(32)
    expect(icon!.width).toBe(20)
    if (width < 640) expect(icon!.x + icon!.width / 2).toBeCloseTo(expand!.x + expand!.width / 2, 1)
    expect(icon!.y + icon!.height / 2).toBeCloseTo(expand!.y + expand!.height / 2, 1)
    for (const label of ['Components', 'Templates']) {
      const text = section.getByText(label, { exact: true }).first()
      await expect(text).toBeVisible()
      expect(await text.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
      const trigger = section.getByRole('button', { name: label, exact: true })
      await expect(trigger).toHaveCSS('height', '28px')
      const glyph = trigger.locator('[data-slot="leadingIcon"]')
      await expect(glyph).toBeVisible()
      await expect(glyph).toHaveCSS('width', '16px')
    }
    expect(picker!.y + picker!.height / 2).toBeCloseTo(expand!.y + expand!.height / 2, 1)
    expect(picker!.x + picker!.width).toBeLessThan(expand!.x)
    expect(expand!.x + expand!.width).toBeLessThanOrEqual(width)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
})

test('Original toolbar hover keeps the fill exclusive to the active tab', async ({ page }) => {
  test.skip(!await page.evaluate(() => matchMedia('(hover: hover)').matches), 'Requires a hover pointer')
  await page.goto('/')
  const section = page.locator('#action')
  const theme = section.getByRole('button', { name: /Choose theme/ })
  const views = section.getByRole('group', { name: 'Preview type' })
  const components = views.getByRole('button', { name: 'Components' })
  const templates = views.getByRole('button', { name: 'Templates' })
  await expect(theme).toHaveAccessibleName('Choose theme, happydesigns')
  await templates.hover()
  await expect(templates).toHaveCSS('color', await components.evaluate(el => getComputedStyle(el).color))
  await expect(templates).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(components).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await templates.click()
  await expect(templates).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(templates).toBeFocused()
  for (const action of [theme, section.getByRole('link', { name: 'Open Brand Studio' })]) {
    const shadow = await action.evaluate(el => getComputedStyle(el).boxShadow)
    await action.hover()
    await expect(action).not.toHaveCSS('box-shadow', shadow)
    await expect(action).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  }
})

test('chapter links and sentence links retain distinct treatments', async ({ page }) => {
  await page.goto('/docs/guide/overview')
  const chapter = page.locator('main .not-prose a[href$="/typography"]').first()
  await expect(chapter).toHaveCSS('text-decoration-line', 'none')
  if (await page.evaluate(() => matchMedia('(hover: hover)').matches)) {
    await chapter.hover()
    await expect(chapter).toHaveCSS('text-decoration-line', 'underline')
  }
  await expect(page.locator('main p a[href="/docs/guide/installation"]').last()).toHaveCSS('text-decoration-line', 'underline')
})

for (const colorScheme of ['light', 'dark'] as const) {
  test('chapter and footer backgrounds follow the adjoining section in ' + colorScheme, async ({ page }) => {
    await page.emulateMedia({ colorScheme })
    await page.goto('/')
    const guide = page.locator('#guide')
    const footer = page.getByRole('contentinfo')
    const surface = (node: Element) => getComputedStyle(node).backgroundColor
    const base = await page.locator('body').evaluate(surface)
    const workbench = page.locator('section#action')
    const section = await page.locator('#get-started').evaluate(surface)
    expect(section).toBe(base)
    await expect(workbench).toHaveCSS('border-top-width', '1px')
    await expect(workbench).toHaveCSS('border-inline-width', '0px')
    const identity = await guide.locator('.guide-display').locator('..').evaluate(surface)
    expect(identity).not.toBe(base)
    const edge = await workbench.evaluate(el => getComputedStyle(el).borderTopColor)
    const hero = page.locator('.guide-hero')
    const divider = await hero.evaluate(el => getComputedStyle(el).boxShadow)
    expect(divider).toContain(edge)
    expect(divider).toContain('0px 1px 0px')
    const bottom = await hero.evaluate(el => el.getBoundingClientRect().bottom)
    expect(await guide.evaluate(el => el.getBoundingClientRect().top)).toBeCloseTo(bottom, 1)
    await expect(workbench.locator('[data-showcase-components]')).toHaveCSS('border-color', edge)
    for (const control of [workbench.getByRole('group', { name: 'Preview type' }), workbench.getByRole('link', { name: 'Open Brand Studio' })]) {
      const ring = await control.evaluate(el => getComputedStyle(el).boxShadow)
      expect(ring).toContain(edge)
    }
    // Resolve both rgb() and color-mix() to the same 8-bit sRGB channels.
    const rgba = (el: Element) => {
      const ctx = document.createElement('canvas').getContext('2d')!
      ctx.fillStyle = getComputedStyle(el).backgroundColor
      ctx.fillRect(0, 0, 1, 1)
      return Array.from(ctx.getImageData(0, 0, 1, 1).data)
    }
    const channels = await workbench.evaluate(rgba)
    expect(channels).toEqual(colorScheme === 'dark' ? [41, 40, 39, 255] : [243, 238, 232, 255])
    await expect(guide).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    await expect(guide.locator('..')).toHaveCSS('background-color', await page.locator('.guide-hero').locator('..').evaluate(surface))
    await expect(footer).toHaveCSS('background-color', section)
    if (colorScheme === 'light') {
      const selected = workbench.getByRole('button', { name: 'Components', pressed: true })
      // The active tab uses the raised white surface on the muted workbench.
      expect(await selected.evaluate(rgba)).toEqual([255, 255, 255, 255])
    }
    const panel = workbench.locator('[data-showcase-components]')
    const frame = footer.locator(':scope > div > div')
    expect(await frame.evaluate(rgba)).toEqual([36, 36, 35, 255])
    const end = frame.locator('.guide-footer-end')
    await expect(end).toHaveText(/^\s*Copyright © [0-9]{4} happydesigns\s*$/)
    await expect(end.locator('a')).toHaveCount(0)
    const separators = await frame.locator(':scope > div > div').evaluateAll(cols =>
      cols.map(col => getComputedStyle(col).borderRightWidth))
    const desktop = await page.evaluate(() => matchMedia('(min-width: 64rem)').matches)
    expect(separators).toEqual(desktop ? ['1px', '1px', '1px', '0px'] : Array(4).fill('0px'))
    await expect(frame.locator('[data-hd-mark="signature"]')).toHaveAttribute('data-mode', 'dark')
    await expect(frame).toHaveCSS('border-top-color', await panel.evaluate(el => getComputedStyle(el).borderTopColor))
    const inset = await page.evaluate(() => matchMedia('(min-width: 40rem)').matches)
    const bounds = (el: Element) => {
      const { left, right } = el.getBoundingClientRect()
      return { left, right }
    }
    const radius = await panel.evaluate(el => getComputedStyle(el).borderTopLeftRadius)
    expect(await frame.evaluate(bounds)).toEqual(await (inset ? panel : footer).evaluate(bounds))
    for (const side of ['left', 'right']) {
      await expect(frame).toHaveCSS('border-top-' + side + '-radius', inset ? radius : '0px')
      await expect(frame).toHaveCSS('border-bottom-' + side + '-radius', '0px')
    }
    await guide.getByRole('link', { name: 'Colors' }).click()
    await expect(page).toHaveURL(/\/docs\/guide\/colors$/)
    await expect(footer).toHaveCSS('background-color', base)
    expect(await frame.evaluate(rgba)).toEqual([36, 36, 35, 255])
    await page.getByRole('banner').locator('a[href="/"]').first().click()
    await expect(page).toHaveURL(/\/$/)
    await expect(footer).toHaveCSS('background-color', section)
  })
}

test('showcase fields stay legible in narrow and wide columns', async ({ page }) => {
  await page.goto('/#action')
  const gallery = page.locator('#action [data-showcase-components]')
  const email = gallery.locator('[data-example="input"] input[type="email"]')
  const pin = gallery.locator('[data-example="pin-input"] input').first()
  await expect(email).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  await expect(pin).toHaveCSS('box-shadow', await email.evaluate(el => getComputedStyle(el).boxShadow))

  for (const width of [320, 390, 640, 1024, 1280, 1554]) {
    await page.setViewportSize({ width, height: 850 })
    // A resize can change the grid and the container queries before fonts settle.
    await expect.poll(() => gallery.evaluate(async (el) => {
      const inputs = el.querySelectorAll<HTMLInputElement>('[data-example="input"] input, [data-example="report-bug"] input, [data-example="invite-team"] input[type="email"]')
      await document.fonts.ready
      const ctx = document.createElement('canvas').getContext('2d')!
      return Array.from(inputs).flatMap((input) => {
        const style = getComputedStyle(input)
        const textStyle = input.value ? style : getComputedStyle(input, '::placeholder')
        ctx.font = textStyle.font || `${textStyle.fontWeight} ${textStyle.fontSize} ${textStyle.fontFamily}`
        // Input clientWidth excludes padding in some Chromium builds. Start
        // from the border box so padding is always subtracted exactly once.
        const space = input.getBoundingClientRect().width
          - parseFloat(style.borderLeftWidth) - parseFloat(style.borderRightWidth)
          - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
        const text = input.value || input.placeholder
        const measured = ctx.measureText(text).width
        return measured > space + 1 ? [{ text, measured, space, font: ctx.font }] : []
      })
    }), { message: 'Visible field text at ' + width }).toEqual([])
    const labels = gallery.locator('[data-example="tabs"] [role="tab"] [data-slot="label"], [data-example="report-bug"] [role="combobox"] [data-slot="value"]')
    await expect(labels).toHaveCount(4)
    expect(await labels.evaluateAll(items => items.every(item => item.scrollWidth <= item.clientWidth))).toBe(true)
  }
})

test('the compact desktop selector uses the component and layout symbols', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#action')
  const picker = page.getByRole('group', { name: 'Preview type' })
  await expect(page.locator('#action [data-example="input"] kbd').last()).toBeVisible()
  await expect(picker).toHaveCSS('width', '272px')
  await expect(picker).toHaveCSS('height', '32px')
  await expect(picker).toHaveCSS('column-gap', '4px')
  for (const [label, icon] of [['Components', 'blocks'], ['Templates', 'layout-template']] as const) {
    const button = picker.getByRole('button', { name: label })
    await expect(button).toHaveCSS('width', '132px')
    await expect(button).toHaveCSS('height', '28px')
    const glyph = button.locator('[data-slot="leadingIcon"]')
    await expect(glyph).toHaveClass(new RegExp('i-lucide:' + icon + '( |$)'))
    await expect(glyph).toHaveCSS('width', '16px')
  }
})

test('the header uses one text-only navigation list on every screen', async ({ page, isMobile }) => {
  await page.goto('/docs/guide/colors')
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click()
  const shell = isMobile ? page.getByRole('dialog') : page.getByRole('banner')
  const nav = shell.getByRole('navigation', { name: 'Main navigation' })
  await expect(nav.locator('[data-slot="list"]')).toHaveCount(1)
  await expect(nav.locator('[data-slot="separator"], [data-slot="linkLeadingIcon"]')).toHaveCount(0)
  await expect(nav.getByRole('link')).toHaveText(['Foundations', 'Identity', 'Application'])
  await expect(nav.getByRole('link', { name: 'Foundations' })).toHaveAttribute('href', '/docs/guide/overview')
  await expect(nav.getByRole('link', { name: 'Identity' })).toHaveAttribute('href', '/docs/guide/logos')
  await nav.getByRole('link', { name: 'Application' }).click()
  await expect(page).toHaveURL(/\/docs\/guide\/installation$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Installation')
})

test('the raw pages include the content behind the guide examples', async ({ request }) => {
  for (const [slug, text] of Object.entries({
    'overview': 'Structure before decoration.',
    'colors': source.brand.colors.coral[400],
    'typography': 'Card heading',
    'logos': '/happydesigns-logos.zip',
    'voice': 'Choose a file under 5 MB',
    'graphic-language': 'wide and narrow crops',
    'icons': 'icones.js.org/collection/lucide',
    'styles': 'Feedback beside the field'
  })) {
    const response = await request.get('/raw/docs/guide/' + slug + '.md')
    expect(response.ok()).toBe(true)
    const markdown = await response.text()
    expect(markdown).toContain(text)
    expect(markdown).not.toMatch(/<([a-z]+-[a-z-]+)[^>]*>\s*<\/\1>/)
  }
})

for (const mode of ['light', 'dark'] as const) {
  test('header mode icon is painted before hydration in ' + mode, async ({ page }) => {
    const opposite = mode === 'dark' ? 'light' : 'dark'
    await page.emulateMedia({ colorScheme: opposite })
    await page.addInitScript(value => localStorage.setItem('nuxt-color-mode', value), mode)
    let resume!: () => void
    const paused = new Promise<void>((resolve) => {
      resume = resolve
    })
    await page.route(/\/_nuxt\/.*\.js(?:\?|$)/, async (request) => {
      await paused
      await request.continue()
    })
    const header = page.getByRole('banner')
    const initial = header.getByRole('button', { name: 'Toggle color mode' })
    const visible = mode === 'light' ? 'sun' : 'moon'
    const icon = header.locator('[class*="lucide:' + visible + '"]')
    let box
    try {
      await page.goto('/docs/guide/overview', { waitUntil: 'commit' })
      await expect(initial).toBeVisible()
      await expect(initial.locator('.iconify:visible')).toHaveCount(1)
      await expect(icon).toBeVisible()
      await expect(icon).not.toHaveCSS('mask-image', 'none')
      box = await initial.boundingBox()
    } finally {
      resume()
    }
    const button = header.getByRole('button', { name: 'Switch to ' + opposite + ' mode' })
    await expect(button).toBeVisible()
    await expect(icon).toBeVisible()
    expect(await button.boundingBox()).toEqual(box)
    await button.focus()
    await page.keyboard.press('Enter')
    await expect(header.getByRole('button', { name: 'Switch to ' + mode + ' mode' })).toBeFocused()
    await expect(icon).toBeHidden()
    await expect.poll(() => page.evaluate(() => localStorage.getItem('nuxt-color-mode'))).toBe(opposite)
  })
}

test('guide chapters keep their destinations and native controls', async ({ page, isMobile }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/docs/guide/spacing')
  const toggle = page.getByRole('switch', { name: /Limit the example/ })
  await expect(toggle).toBeVisible()
  await page.waitForLoadState('networkidle')
  await toggle.click()
  await expect(toggle).toBeChecked()
  const owner = page.getByRole('textbox', { name: 'Owner' })
  const project = page.getByRole('textbox', { name: 'Project' })
  expect((await owner.boundingBox())!.y).toBeGreaterThan((await project.boundingBox())!.y)
  if (isMobile) {
    await expect(page.getByRole('button', { name: 'On this page' })).toHaveCount(1)
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Application', exact: true }).click()
  }
  const sidebar = isMobile ? page.getByRole('dialog') : page.locator('aside').first()
  await sidebar.getByRole('link', { name: 'Design tokens', exact: true }).click()
  await expect(page).toHaveURL(/\/docs\/guide\/design-tokens$/)
  const form = page.getByRole('link', { name: 'Try the form', exact: true })
  await expect(form).toHaveCSS('background-color', rgb(source.brand.colors.graphite))
  await expect(page.getByRole('link', { name: 'Install the layer', exact: true })).toHaveCSS('background-color', rgb(source.brand.colors.coral[500]))
  await form.click()
  await page.getByText('Show theme overrides', { exact: true }).first().click()
  await expect(page.getByLabel('Configured styles')).toContainText('happydesigns')
})

test('search shares the three chapters and opens Installation first in Application', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('banner').getByRole('button', { name: /Search/ }).first().click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText(/Foundations.*Brand principles.*Identity.*Logos.*Application.*Installation.*Icons/s)
  await expect(dialog.getByText('Guide', { exact: true })).toHaveCount(0)
  await dialog.getByRole('textbox').fill('Installation')
  await expect(dialog).toContainText(/Application.*Installation/s)
  await dialog.getByRole('option', { name: /^Installation/ }).first().click()
  await expect(page).toHaveURL(/\/docs\/guide\/installation$/)
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('pre').first()).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('pre').first()).toHaveCSS('background-color', 'rgb(41, 40, 39)')
})

test('the closing section links to installation and principles in keyboard order', async ({ page }) => {
  await page.goto('/#get-started')
  const section = page.getByRole('region', { name: 'Ready to build?' })
  for (const area of [page.locator('.guide-hero'), section]) {
    const links = area.getByRole('link')
    await expect(links).toHaveText(['Read the guide', 'Install the Nuxt layer'])
    await expect(links.first()).toHaveAttribute('href', '/docs/guide/overview')
    await expect(links.last()).toHaveAttribute('href', '/docs/guide/installation')
    await expect(links.first()).toHaveCSS('background-color', rgb(source.brand.colors.graphite))
    await expect(links.last()).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  }
  const install = section.getByRole('link', { name: 'Install the Nuxt layer' })
  const guide = section.getByRole('link', { name: 'Read the guide' })
  await guide.focus()
  await page.keyboard.press('Tab')
  await expect(install).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/docs\/guide\/installation$/)
  await page.goBack()
  await guide.click()
  await expect(page).toHaveURL(/\/docs\/guide\/overview$/)
})

test('home guide uses compact chapter links and keeps the full page titles', async ({ page }) => {
  await page.goto('/#guide')
  const guide = page.locator('#guide')
  await expect(guide.getByRole('heading', { level: 2 })).toHaveText('Brand guide.')
  await expect(guide.getByRole('heading', { level: 3 })).toHaveCount(3)
  for (const [label, slug] of Object.entries({
    'Principles': 'overview',
    'Spacing': 'spacing',
    'UI styles': 'styles',
    'Tokens': 'design-tokens'
  })) {
    await expect(guide.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', '/docs/guide/' + slug)
  }
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 360, 390, 768, 1024, 1280, 1587]) {
    await page.setViewportSize({ width, height: 900 })
    const rows = await guide.locator('#foundations nav a').evaluateAll(links =>
      links.map(link => link.getBoundingClientRect().top))
    const narrow = await guide.locator('#foundations nav').evaluate(el => el.clientWidth < 328)
    expect(new Set(rows).size).toBe(narrow ? 2 : 1)
    expect(rows[0]).toBe(rows[1])
    expect(rows[2]).toBe(rows[3])
  }
  await guide.getByRole('link', { name: 'Spacing', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Spacing & layout')
})

test('the header links to the repository and the footer keeps the direct contacts', async ({ page, isMobile }) => {
  for (const path of ['/', '/docs/guide/installation']) {
    await page.goto(path)
    const repository = page.getByRole('banner').getByRole('link', { name: /repository on GitHub/ })
    await expect(repository).toBeVisible()
    await expect(repository).toHaveAttribute('href', 'https://github.com/happydesigns/brand')
    await expect(repository).toHaveAttribute('target', '_blank')
    const header = page.getByRole('banner')
    await expect(header.getByRole('link', { name: /GitHub/i })).toHaveCount(1)
    const search = header.getByRole('button', { name: /Search/ })
    const mode = header.getByRole('button', { name: /Switch to/ })
    await repository.focus()
    await page.keyboard.press('Tab')
    await expect(mode).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(search).toBeFocused()
    const controls = [repository, mode, search]
    if (isMobile) controls.push(header.getByRole('button', { name: 'Open menu' }))
    const positions = await Promise.all(controls.map(control => control.evaluate(el => el.getBoundingClientRect().left)))
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
    const footer = page.getByRole('contentinfo')
    await expect(footer.locator('a[href*="github.com"]')).toHaveCount(0)
    await expect(footer.locator('a[href="mailto:hello@happydesigns.de"]')).toBeVisible()
    await expect(footer.locator('a[href="https://www.happydesigns.de"]')).toBeVisible()
  }
})
