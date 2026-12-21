import type AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'

type Violation = Awaited<ReturnType<AxeBuilder['analyze']>>['violations'][number]

// Reviewed light-mode demo badges. These still fail WCAG AA. Match the
// approved rendering, never a lower contrast threshold for other content.
const badges = [
  { example: 'analytics', text: '+10%' },
  { example: 'dashboard', text: '+12.5%' }
]

export async function reviewFindings(page: Page, violations: Violation[], path: string, mode: string) {
  const remaining = new Set(path === '/' && mode === 'light' ? badges : [])
  const findings = []
  for (const rule of violations) {
    for (const node of rule.nodes) {
      const [selector] = node.target
      const data = node.any[0]?.data
      let reviewed = false
      if (remaining.size && rule.id === 'color-contrast' && node.target.length === 1 && typeof selector === 'string'
        && node.any.length === 1 && !node.all.length && !node.none.length
        && data?.fgColor === '#008341' && data.bgColor === '#e3eee5'
        && data.contrastRatio === 4.07 && data.expectedContrastRatio === '4.5:1'
        && data.fontSize === '7.5pt (10px)' && data.fontWeight === 'normal') {
        const matches = await page.locator(selector).evaluateAll(elements => elements.map(el => ({
          example: el.closest('#action [data-example]')?.getAttribute('data-example'),
          text: el.textContent?.trim()
        })))
        const badge = badges.find(b => matches.length === 1 && matches[0].example === b.example && matches[0].text === b.text)
        if (badge) reviewed = remaining.delete(badge)
      }
      findings.push({ rule: rule.id, target: node.target, reason: node.failureSummary ?? rule.help, reviewed })
    }
  }
  return findings
}
