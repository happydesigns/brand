import { test, expect } from './fixtures'

test('installation documents the usable public layer', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const install = page.locator('#install-package')
  for (const [tab, content] of [
    ['Terminal', 'pnpm add @happydesigns/brand'],
    ['nuxt.config.ts', '\'@happydesigns/brand\''],
    ['app/assets/css/main.css', '@happydesigns/brand/styles.css']
  ] as const) {
    await install.getByRole('tab', { name: tab, exact: true }).click()
    await expect(install.getByRole('tabpanel', { name: tab, exact: true })).toContainText(content)
  }
  expect(await page.locator('html').evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
})

test('homepage opens the guide through a working link', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('main').locator('a[href="/docs/guide/overview"]').first().click()
  await expect(page).toHaveURL(/\/docs\/guide\/overview$/)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('brand reveal is keyboard operable and bounded', async ({ page }) => {
  await page.goto('/')
  const reveal = page.getByRole('slider', { name: 'Reveal the happydesigns theme' })
  await reveal.focus()
  await expect(reveal).toBeFocused()
  const initial = Number(await reveal.getAttribute('aria-valuenow'))
  await reveal.press('ArrowRight')
  await expect.poll(async () => Number(await reveal.getAttribute('aria-valuenow'))).toBeGreaterThan(initial)
  await reveal.press('Home')
  await reveal.press('ArrowLeft')
  await expect(reveal).toHaveAttribute('aria-valuenow', await reveal.getAttribute('aria-valuemin') || '0')
  await reveal.press('End')
  await reveal.press('ArrowRight')
  await expect(reveal).toHaveAttribute('aria-valuenow', await reveal.getAttribute('aria-valuemax') || '100')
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
