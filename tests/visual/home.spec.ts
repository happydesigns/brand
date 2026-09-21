import { test, expect } from '@playwright/test'

for (const mode of ['light', 'dark'] as const) {
  test('homepage review in ' + mode, async ({ page }, testInfo) => {
    await page.emulateMedia({ colorScheme: mode })
    await page.goto('/')
    await expect(page.getByRole('slider', { name: 'Reveal the happydesigns theme' })).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    const path = testInfo.outputPath('homepage.png')
    await page.screenshot({ path, fullPage: true, animations: 'disabled' })
    await testInfo.attach('homepage', { path, contentType: 'image/png' })
  })
}
