import { defineConfig, devices } from '@playwright/test'

const isCI = Boolean(process.env['CI'])
const allBrowsers = process.env['ALL_BROWSERS'] === '1'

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
    // Playwright sets SITE_PORT when the server starts. See webServer.wait.
    baseURL: `http://localhost:${process.env['SITE_PORT']}`,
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
    // Port 0 lets the system choose a free port, so the tests always use the site they built,
    // and two checkouts can test at the same time.
    env: { PORT: '0' },
    wait: { stdout: /Serving http:\/\/localhost:(?<site_port>\d+)/ },
  },
})
