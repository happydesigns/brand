import { test as base, expect } from '@playwright/test'

export const test = base.extend<{ runtimeErrors: undefined }>({
  runtimeErrors: [async ({ page }, use) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    await use(undefined)
    expect(errors, 'No unhandled errors in the host or its frames').toEqual([])
  }, { auto: true }]
})
export { expect }
