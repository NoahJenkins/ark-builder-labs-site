import { expect, test } from '@playwright/test'

test('the active page is marked in the main menu', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 })
  await page.goto('/about')
  const active = page.locator('header nav [aria-current="page"]')
  await expect(active).toHaveCount(1)
  await expect(active).toHaveText('About')
})

test('an unknown address shows the 404 page with a 404 status', async ({ page }) => {
  const response = await page.goto('/no-such-page')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'This page could not be found.' })).toBeVisible()
  await expect(page.locator('header')).toBeVisible()
})

test('alternative addresses redirect to the clean one', async ({ request }) => {
  for (const path of ['/about/', '/about.html']) {
    const response = await request.get(path, { maxRedirects: 0 })
    expect(response.status(), path).toBe(308)
    expect(response.headers()['location'], path).toBe('/about')
  }
})

test('social card addresses already shared keep working', async ({ request }) => {
  for (const path of ['/opengraph-image', '/twitter-image', '/opengraph-image.png']) {
    const response = await request.get(path)
    expect(response.headers()['content-type'], path).toBe('image/png')
  }
})

test.describe('Mobile menu', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/')
  })

  test('opens, and closes from the button and from the backdrop', async ({ page }) => {
    const menu = page.locator('[data-mobile-menu]')
    await expect(menu).toBeHidden()

    for (const close of [
      () => page.getByRole('button', { name: 'Close menu' }).click(),
      () => page.locator('[data-mobile-backdrop]').click({ position: { x: 20, y: 300 } }),
    ]) {
      await page.getByRole('button', { name: 'Toggle menu' }).click()
      await expect(menu).toBeInViewport({ ratio: 1 })
      await close()
      await expect(menu).toBeHidden()
    }
  })

  test('takes the keyboard focus, and gives it back on Escape', async ({ page }) => {
    const toggle = page.getByRole('button', { name: 'Toggle menu' })
    await toggle.click()
    await expect(page.getByRole('button', { name: 'Close menu' })).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(page.locator('header :focus')).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(page.locator('[data-mobile-menu]')).toBeHidden()
    await expect(toggle).toBeFocused()
  })

  test('every link can be reached on a landscape phone', async ({ page }) => {
    await page.setViewportSize({ width: 667, height: 375 })
    await page.getByRole('button', { name: 'Toggle menu' }).click()
    const last = page.locator('[data-mobile-menu]').getByRole('link').last()
    await last.scrollIntoViewIfNeeded()
    await expect(last).toBeInViewport({ ratio: 1 })
  })

  test('its links navigate', async ({ page }) => {
    await page.getByRole('button', { name: 'Toggle menu' }).click()
    await page.locator('[data-mobile-menu]').getByRole('link', { name: 'About' }).click()
    await expect(page).toHaveURL('/about')
  })
})
