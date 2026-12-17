import AxeBuilder from '@axe-core/playwright'
import { test, expect, rgb } from './fixtures'
import source from '../../src/brand/brand.studio.json' with { type: 'json' }

for (const path of ['/', '/docs/guide/overview', '/docs/guide/colors']) {
  for (const mode of ['light', 'dark'] as const) {
    test(path + ' has no accessibility findings in ' + mode, async ({ page }, testInfo) => {
      await page.emulateMedia({ colorScheme: mode })
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.getByRole('banner').getByRole('button', { name: /Switch to/ }).first()).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
      await testInfo.attach('accessibility', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' })
      // Preserve every rule and failing node in the attachment. Keep the CI
      // failure readable even when the same color appears in many places.
      const findings = results.violations.flatMap(rule => rule.nodes.map(node => ({
        rule: rule.id,
        target: node.target,
        reason: node.failureSummary ?? rule.help
      })))
      expect(findings).toEqual([])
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
