import { expect, test } from '@playwright/test'

test.describe('Blog', () => {
  test('listing opens a post, and its back link returns', async ({ page }) => {
    await page.goto('/blog')
    await expect(page.getByRole('heading', { name: /insights & updates/i })).toBeVisible()

    await page.getByRole('link', { name: /read more/i }).first().click()
    await expect(page).toHaveURL(/\/blog\/.+/)

    await page.getByRole('link', { name: /back to blog/i }).click()
    await expect(page).toHaveURL('/blog')
  })

  test('category filter shows only matching posts', async ({ page }) => {
    await page.goto('/blog')
    const posts = page.locator('[data-category]')
    const visible = page.locator('[data-category]:visible')
    const total = await posts.count()

    // Relabel one post so there is something to hide, whatever is published.
    const category = (await posts.first().getAttribute('data-category'))!
    await posts.first().evaluate((post) => post.setAttribute('data-category', 'Other'))
    const button = page.getByRole('button', { name: category, exact: true })
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(visible).toHaveCount(await page.locator(`[data-category="${category}"]`).count())

    await page.getByRole('button', { name: 'All' }).click()
    await expect(visible).toHaveCount(total)
  })

  test('post images load', async ({ page }) => {
    await page.goto('/blog')
    const image = page.locator('main img').first()
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0)
    expect(await image.evaluate((element: HTMLImageElement) => element.currentSrc)).toMatch(/\.webp$/)
  })
})
