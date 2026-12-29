import { expect, test } from '@playwright/test'

test.describe('Homepage', () => {
  test('call-to-action buttons lead to the right pages', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle('Ark Builder Labs')
    await page.getByRole('link', { name: 'Get a Quote' }).click()
    await expect(page).toHaveURL('/contact')

    await page.goBack()
    await page.getByRole('link', { name: 'View Our Services' }).click()
    await expect(page).toHaveURL('/services')
  })

  test('sections fade in as they scroll into view', async ({ page }) => {
    await page.goto('/')
    const heading = page.getByRole('heading', { name: /ready to build your next project/i })
    const block = page.locator('.reveal', { has: heading })
    await expect(block).toHaveCSS('opacity', '0')
    await heading.scrollIntoViewIfNeeded()
    await expect(block).toHaveCSS('opacity', '1')
    await expect(block).toHaveCSS('transform', 'none')
  })

  test('no page logs an error', async ({ page }) => {
    const problems: string[] = []
    page.on('pageerror', (error) => problems.push(error.message))
    page.on('response', (response) => {
      if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`)
    })
    for (const path of ['/', '/about', '/services', '/services/web-mobile', '/blog', '/blog/welcome-to-our-blog', '/contact']) {
      await page.goto(path)
    }
    expect(problems).toEqual([])
  })

  test('content is readable without JavaScript', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL: baseURL! })
    const page = await context.newPage()
    await page.goto('/about')
    await expect(page.getByRole('heading', { name: 'Our Story' })).toBeVisible()
    await expect(page.locator('.reveal').first()).toHaveCSS('opacity', '1')
    await context.close()
  })
})

test('nothing moves for a visitor who asked for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('[data-weather] > *').first()).toBeAttached()
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
})
