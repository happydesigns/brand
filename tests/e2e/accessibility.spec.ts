import AxeBuilder from '@axe-core/playwright'
import { test, expect } from './fixtures'

// Node-scoped, capped upstream findings; see CONTRIBUTING.md.
// These are debt, not an assertion of WCAG conformance. Never suppress whole rules.
const upstreamFindings = [
  { rule: 'button-name', selector: 'header button.-me-1\\.5', maximum: 1, owner: 'Docus IconMenuToggle: missing accessible name' },
  { rule: 'button-name', selector: 'main button[id^="reka-dropdown-menu-trigger-"][aria-haspopup="menu"]', maximum: 1, owner: 'Docus DocsPageHeaderLinks: copy dropdown trigger has no name' },
  { rule: 'nested-interactive', selector: 'main [role="separator"]:has(a[href$="/issues/new/choose"])', maximum: 1, owner: 'Docus docs page: repository action links inside USeparator' }
]

for (const path of ['/', '/docs/guide/overview', '/docs/guide/colors']) {
  for (const mode of ['light', 'dark'] as const) {
    test(path + ' has no new accessibility findings in ' + mode, async ({ page }, testInfo) => {
      await page.emulateMedia({ colorScheme: mode })
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.getByRole('banner').getByRole('button', { name: /Switch to/ }).first()).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
      await testInfo.attach('accessibility', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' })
      const unexpected = []
      const counts = new Map<string, number>()
      for (const violation of results.violations) {
        for (const node of violation.nodes) {
          let accepted = false
          for (const known of upstreamFindings.filter(finding => finding.rule === violation.id)) {
            if (node.target.length !== 1 || typeof node.target[0] !== 'string') continue
            const matches = await page.locator(node.target[0]).evaluate((el, selector) => el.matches(selector), known.selector)
            if (!matches) continue
            const count = (counts.get(known.owner) ?? 0) + 1
            counts.set(known.owner, count)
            accepted = count <= known.maximum
            break
          }
          if (!accepted) unexpected.push({ rule: violation.id, target: node.target, summary: node.failureSummary })
        }
      }
      for (const [owner, count] of counts) testInfo.annotations.push({ type: 'known-upstream-a11y', description: owner + ' (' + count + ')' })
      expect(unexpected).toEqual([])
    })
  }
}
