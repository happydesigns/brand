import { test, expect } from '../e2e/fixtures'
import source from '../../src/brand/brand.studio.json' with { type: 'json' }

// Optional integrations require a host with both preview layers installed.
for (const template of ['course', 'booking']) {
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
