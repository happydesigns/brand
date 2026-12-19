import { writeFile } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
import { test, expect, rgb } from './fixtures'
import { reviewFindings } from './reviewed-contrast'
import source from '../../src/brand/brand.studio.json' with { type: 'json' }

for (const path of ['/', '/docs/guide/overview', '/docs/guide/colors']) {
  for (const mode of ['light', 'dark'] as const) {
    test(path + ' has no unreviewed accessibility findings in ' + mode, async ({ page }, testInfo) => {
      await page.emulateMedia({ colorScheme: mode })
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.getByRole('banner').getByRole('button', { name: /Switch to/ }).first()).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
      const findings = await reviewFindings(page, results.violations, path, mode)
      const report = testInfo.outputPath('accessibility.json')
      await writeFile(report, JSON.stringify({ path, mode, findings, violations: results.violations }, null, 2))
      await testInfo.attach('accessibility', { path: report, contentType: 'application/json' })
      expect(findings.filter(finding => !finding.reviewed)).toEqual([])
    })
  }
}

for (const colorScheme of ['light', 'dark'] as const) {
  test('Native switch track and field focus in ' + colorScheme, async ({ page }) => {
    await page.emulateMedia({ colorScheme })
    await page.goto('/')
    const panel = page.locator('#action')
    const toggle = panel.getByRole('switch', { checked: false }).first()
    const track = await toggle.evaluate((el) => {
      const probe = document.createElement('span')
      probe.style.backgroundColor = 'var(--ui-bg-accented)'
      el.appendChild(probe)
      const value = getComputedStyle(probe).backgroundColor
      probe.remove()
      return value
    })
    await expect(toggle).toHaveCSS('background-color', track)
    const input = panel.locator('input[type=email]').first()
    await page.keyboard.press('Tab')
    await input.focus()
    await expect(input).toBeFocused()
    await expect(input).toHaveCSS('outline-style', 'solid')
    await expect(input).toHaveCSS('outline-width', '3px')
    const ring = colorScheme === 'light' ? rgb(source.brand.colors.coral[500]) : rgb(source.brand.colors.coral[400])
    await expect.poll(() => input.evaluate(el => getComputedStyle(el).boxShadow)).toContain(ring)
  })
}
