import { defineConfig, devices } from '@playwright/test'

const isCI = Boolean(process.env['CI'])
const port = process.env['PORT'] ?? '3000'

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  ...(isCI && { workers: 4 }),
  reporter: isCI ? 'github' : [['html', { open: 'never' }]],
  timeout: 60_000,
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'on-first-retry',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  // CI installs only Chromium, to keep the job short.
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    ...(isCI
      ? []
      : [
          { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
          { name: 'webkit', use: { ...devices['Desktop Safari'] } },
          { name: 'Mobile Chrome', use: { ...devices['Pixel 5'] } },
          { name: 'Mobile Safari', use: { ...devices['iPhone 12'] } },
        ]),
  ],
  webServer: {
    command: 'pnpm run build && pnpm run start',
    url: `http://localhost:${port}`,
    reuseExistingServer: !isCI,
  },
})
