import { test, expect } from './fixtures'
import source from '../../src/brand/brand.studio.json' with { type: 'json' }

test('guide exposes the configured brand facts', async ({ page }) => {
  await page.goto('/docs/guide/colors')
  const reference = page.locator('[data-brand-reference]')
  await expect(reference.getByText(source.brand.colors.coral['500'], { exact: true })).toBeVisible()
  await expect(reference.getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'primary', exact: true }) })).toContainText(source.theme.ui.colors.primary)
  await page.goto('/docs/guide/typography')
  await expect(page.locator('[data-brand-reference]')).toContainText(source.brand.typography.sans)
})

for (const template of ['docs', 'course', 'booking']) {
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

test('header Studio link opens the workspace and production has no source writer', async ({ page, request }) => {
  await page.goto('/docs/guide/overview')
  await page.getByRole('banner').getByRole('link', { name: 'Open Brand Studio' }).click()
  await expect(page).toHaveURL(/\/studio/)
  await expect(page.getByRole('main', { name: 'Brand Studio' })).toBeVisible()
  expect((await request.get('/api/id-studio/source')).status()).toBe(404)
})
