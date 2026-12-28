import { defineConfig, devices } from '@playwright/test'

const isCI = Boolean(process.env['CI'])
const allBrowsers = process.env['ALL_BROWSERS'] === '1'
const port = process.env['PORT'] ?? '3000'

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  // Two locally: the default of six doubles the CPU time to save about two seconds.
  workers: isCI ? 4 : 2,
  reporter: isCI ? 'github' : [['html', { open: 'never' }]],
  timeout: 60_000,
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'on-first-retry',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  // Chromium only, as in CI. Five browsers at once swamp a shared machine, so the rest are opt-in.
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    ...(!allBrowsers
      ? []
      : [
          { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
          { name: 'webkit', use: { ...devices['Desktop Safari'] } },
          { name: 'Mobile Chrome', use: { ...devices['Pixel 5'] } },
          { name: 'Mobile Safari', use: { ...devices['iPhone 12'] } },
        ]),
  ],
  webServer: {
    command: 'node --run build && node --run start',
    url: `http://localhost:${port}`,
    reuseExistingServer: !isCI,
  },
})
