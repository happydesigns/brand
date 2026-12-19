import { test as base, expect } from '@playwright/test'

export function rgb(hex: string) {
  const channels = hex.slice(1).match(/../g)!.map(pair => Number.parseInt(pair, 16))
  return `rgb(${channels.join(', ')})`
}

export const test = base.extend<{ runtimeErrors: undefined }>({
  runtimeErrors: [async ({ page }, use) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    await use(undefined)
    expect(errors, 'No unhandled errors in the host or its frames').toEqual([])
  }, { auto: true }]
})
export { expect }
