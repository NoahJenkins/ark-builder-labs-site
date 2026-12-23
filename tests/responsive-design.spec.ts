import { expect, test } from '@playwright/test'

const PAGES = ['/', '/about', '/services', '/services/web-mobile', '/blog', '/blog/welcome-to-our-blog', '/contact']

for (const [name, width, height] of [
  ['mobile', 375, 667],
  ['tablet', 768, 1024],
  ['desktop', 1200, 800],
] as const) {
  test(`no page scrolls sideways on ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    for (const path of PAGES) {
      await page.goto(path, { waitUntil: 'domcontentloaded' })
      await expect(page.locator('header')).toBeVisible()
      // Sections waiting to slide in sit off to the side, so measure once all have arrived.
      await page.evaluate(() => document.querySelectorAll('.reveal, .stagger').forEach((element) => element.classList.add('in-view')))
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(width)
    }
  })
}
