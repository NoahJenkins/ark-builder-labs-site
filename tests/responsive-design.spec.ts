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
      // Also while sections waiting to slide in still sit off to the side.
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(width)
    }
  })
}

test('a list many screens tall still appears on a landscape phone', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await page.goto('/services')
  await page.getByRole('heading', { level: 2 }).first().scrollIntoViewIfNeeded()
  await expect(page.locator('.stagger').first()).toHaveClass(/in-view/)
})
