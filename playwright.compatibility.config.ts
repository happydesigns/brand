import { defineConfig, devices } from '@playwright/test'
import config from './playwright.config'

const production = process.env.STUDIO_PRODUCTION === 'true'

// Retained until ID owns equivalent browser coverage. Run for upstream upgrades.
export default defineConfig({
  ...config,
  testDir: './tests/compatibility',
  grep: production ? /@production/ : undefined,
  projects: [
    { name: 'desktop', grepInvert: /@mobile/, use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } } },
    { name: 'mobile', grep: /@mobile/, use: { ...devices['Pixel 7'] } }
  ],
  use: { ...config.use, baseURL: production ? 'http://127.0.0.1:3031' : 'http://127.0.0.1:3030' },
  webServer: production
    ? config.webServer
    : {
        command: 'pnpm dev --host 127.0.0.1 --port 3030',
        env: { ...process.env, NUXT_DEVTOOLS: 'false' },
        url: 'http://127.0.0.1:3030', reuseExistingServer: false, timeout: 120000
      }
})
