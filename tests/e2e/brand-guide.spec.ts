import { test, expect } from './fixtures'

test.describe('installation without client JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the response includes highlighted installation examples', async ({ page }) => {
    await page.goto('/docs/guide/installation')
    const install = page.locator('#install-package')
    for (const example of ['pnpm add', 'defineNuxtConfig', '@import']) {
      const code = install.locator('pre code').filter({ hasText: example })
      await expect(code).toHaveCount(1)
      const colors = await code.locator('span:not(:has(*))').evaluateAll(tokens =>
        tokens.filter(token => token.textContent?.trim()).map(token => getComputedStyle(token).color)
      )
      expect(new Set(colors).size, example).toBeGreaterThan(1)
    }
  })
})

test('installation documents the usable public layer', async ({ page }) => {
  await page.goto('/docs/guide/installation')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const install = page.locator('#install-package')
  await expect(install.getByRole('heading', { level: 2 })).toHaveCount(3)
  await expect(install.getByRole('button', { name: /copy code/i })).toHaveCount(3)
  const examples = ['pnpm add @happydesigns/brand', '\'@happydesigns/brand\'', '@happydesigns/brand/styles.css']
  for (const [index, example] of examples.entries()) {
    const code = install.locator('pre code').nth(index)
    await expect(code).toBeVisible()
    await expect(code).toContainText(example)
    await expect.poll(() => code.locator('span:not(:has(*))').evaluateAll(tokens =>
      new Set(tokens.filter(token => token.textContent?.trim()).map(token => getComputedStyle(token).color)).size
    )).toBeGreaterThan(1)
  }
  expect(await page.locator('html').evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
})

test('homepage opens the guide through a working link', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('main').locator('a[href="/docs/guide/overview"]').first().click()
  await expect(page).toHaveURL(/\/docs\/guide\/overview$/)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('the embedded showcase scrolls with the page and restores focus on Escape', async ({ page }) => {
  await page.goto('/')
  const section = page.locator('[data-studio-showcase]')
  await expect(section.locator('[data-example]')).toHaveCount(21)
  const email = section.locator('input[type=email]').first()
  await email.fill('studio@example.com')
  const expand = section.getByRole('link', { name: 'Open Brand Studio' })
  await expand.click()
  const dialog = page.getByRole('dialog', { name: 'Brand Studio' })
  await expect(dialog).toBeVisible({ timeout: 30000 })
  const frame = dialog.frameLocator('iframe')
  await expect(frame.getByRole('button', { name: 'Export', exact: true })).toBeVisible()
  await frame.getByRole('button', { name: 'Close Brand Studio' }).focus()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(email).toHaveValue('studio@example.com')
  await expect(expand).toBeFocused()
  await expect(section.getByRole('button', { name: 'Templates' })).toBeVisible()
})

test('color mode changes the rendered guide and survives reload', async ({ page }) => {
  await page.goto('/docs/guide/overview')
  const background = () => page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor)
  const before = await background()
  await page.getByRole('button', { name: /Switch to dark mode/ }).first().click()
  await expect(page.getByRole('button', { name: /Switch to light mode/ }).first()).toBeVisible()
  await expect.poll(background).not.toBe(before)
  const dark = await background()
  await page.reload()
  await expect.poll(background).toBe(dark)
})

test('long guide content wraps or scrolls without being clipped', async ({ page }) => {
  await page.goto('/docs/guide/colors')
  const table = page.getByRole('table').filter({ hasText: 'bg-default' }).first()
  await expect(table).toBeVisible()
  // Stress the real table with a long token; assert behavior, not its wrapper class.
  const result = await table.evaluate((el) => {
    const cell = el.querySelector('td')!
    cell.textContent = 'long-brand-token-'.repeat(80)
    const tableBounds = el.getBoundingClientRect()
    const contentFits = cell.scrollWidth <= cell.clientWidth + 1
      && cell.scrollHeight <= cell.clientHeight + 1
    // Wrapped content is already reachable; unrelated layout overflow is irrelevant.
    if (contentFits && tableBounds.left >= -1 && tableBounds.right <= document.documentElement.clientWidth + 1) return true

    let parent = el.parentElement
    while (parent) {
      const overflow = getComputedStyle(parent).overflowX
      if (parent.scrollWidth > parent.clientWidth + 1) {
        if (overflow === 'hidden' || overflow === 'clip') return false
        if (/auto|scroll/.test(overflow)) {
          parent.scrollLeft = parent.scrollWidth
          return parent.scrollLeft > 0 && cell.scrollHeight <= cell.clientHeight + 1
        }
      }
      parent = parent.parentElement
    }
    return false
  })
  expect(result).toBe(true)
  expect(await page.locator('html').evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
})

test('the front page points to each complete chapter once', async ({ page }) => {
  await page.goto('/')
  const guide = page.locator('#guide')
  await expect(guide.getByRole('link')).toHaveCount(11)
  const chapters = ['overview', 'colors', 'typography', 'spacing', 'logos', 'voice', 'graphic-language', 'installation', 'icons', 'styles', 'design-tokens']
  for (const slug of chapters) {
    await expect(guide.locator(`a[href="/docs/guide/${slug}"]`)).toHaveCount(1)
  }
  await expect(page.locator('#action').getByRole('link', { name: 'Open Brand Studio' })).toHaveCount(1)
  await expect(page.locator('#install-package')).toHaveCount(0)
  await page.locator('.guide-hero').getByRole('link', { name: 'Install the Nuxt layer' }).click()
  await expect(page).toHaveURL(/\/docs\/guide\/installation$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Installation')
})

test('the artwork adapts to a narrow layout', async ({ page }) => {
  await page.goto('/')
  await page.locator('#guide').getByRole('link', { name: 'Graphic language' }).click()
  await page.getByRole('tab', { name: 'Narrow' }).click()
  await expect(page.getByRole('tabpanel').locator('svg[viewBox="0 0 811 527"]')).toBeVisible()
})

test('the unchanged app symbol works on both backgrounds and downloads as SVG', async ({ page }) => {
  await page.goto('/docs/guide/logos')
  await page.getByRole('tab', { name: 'App icon' }).click()
  const panel = page.getByRole('tabpanel')
  await expect(panel.locator('img[src="/logos/happydesigns-symbol.svg"]')).toHaveCount(2)
  const pending = page.waitForEvent('download')
  await panel.getByRole('link', { name: 'Download SVG' }).click()
  expect((await pending).suggestedFilename()).toBe('happydesigns-symbol.svg')
})

test('the example form explains errors and confirms a local edit', async ({ page }) => {
  await page.goto('/docs/guide/styles')
  const field = page.getByRole('textbox', { name: 'Project name' })
  const save = page.getByRole('button', { name: 'Save changes' })
  await expect(save).toBeDisabled()
  await field.fill('')
  await save.click()
  await expect(page.getByText('Enter a project name before saving.')).toBeVisible()
  await field.fill('Test project')
  await save.click()
  await expect(page.getByText('Name saved in this example.')).toBeVisible()
  await expect(save).toBeDisabled()
})
