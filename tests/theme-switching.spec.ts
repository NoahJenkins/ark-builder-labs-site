import { expect, test } from '@playwright/test'

const DARK_BACKGROUND = 'rgb(10, 22, 40)'

test.describe('Theme', () => {
  test('starts light, even when the system prefers dark', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('/')
    await expect(page.locator('html')).toHaveClass('light')
  })

  test('the choice survives a reload and applies to other pages', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('[data-weather] .animate-snowfall').first()).toBeAttached()
    await page.getByRole('button', { name: 'Toggle theme' }).click()
    await expect(page.locator('body')).toHaveCSS('background-color', DARK_BACKGROUND)
    await expect(page.locator('[data-weather] .animate-rainfall').first()).toBeAttached()
    await expect(page.locator('[data-weather] .animate-snowfall')).toHaveCount(0)

    await page.reload()
    await expect(page.locator('body')).toHaveCSS('background-color', DARK_BACKGROUND)
    await page.goto('/about')
    await expect(page.locator('body')).toHaveCSS('background-color', DARK_BACKGROUND)

    await page.getByRole('button', { name: 'Toggle theme' }).click()
    await expect(page.locator('html')).toHaveClass('light')
  })
})
