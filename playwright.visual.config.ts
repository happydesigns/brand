import { defineConfig } from '@playwright/test'
import config from './playwright.config'

// Review artifacts, deliberately separate from behavior/CI assertions.
export default defineConfig({
  ...config,
  testDir: './tests/visual'
})
