import { expect, test, type Page } from '@playwright/test'

/** Answers the contact endpoint in the browser, so nothing is ever sent. */
async function mockApi(page: Page, ...statuses: number[]) {
  const bodies: unknown[] = []
  await page.route('**/api/contact', async (route) => {
    bodies.push(route.request().postDataJSON())
    await route.fulfill({ status: statuses[bodies.length - 1] ?? 200, json: {} })
  })
  return bodies
}

async function fillForm(page: Page) {
  await page.getByLabel('Name *').fill('John Doe')
  await page.getByLabel('Email *').fill('john@example.com')
  await page.getByLabel('Company').fill('Test Company')
  await page.getByLabel('Service Interest *').selectOption('web-mobile')
  await page.getByLabel('Message *').fill('This is a test message.')
}

test.describe('Contact form', () => {
  test.beforeEach(async ({ page }) => {
    await page.route(/app\.cal\.com/, (route) => route.abort())
    await page.goto('/contact')
  })

  test('sends the form, thanks the visitor and clears the fields', async ({ page }) => {
    const bodies = await mockApi(page)
    await fillForm(page)
    await page.getByRole('button', { name: 'Send Message' }).click()

    await expect(page.getByText("Thank you! We'll get back to you within 24 hours.")).toBeVisible()
    await expect(page.getByLabel('Name *')).toHaveValue('')
    await expect(page.getByLabel('Service Interest *')).toHaveValue('')
    expect(bodies).toEqual([
      { name: 'John Doe', email: 'john@example.com', company: 'Test Company', service: 'web-mobile', message: 'This is a test message.' },
    ])
  })

  test('shows every missing field, focuses the first, and clears each once fixed', async ({ page }) => {
    const bodies = await mockApi(page)
    await page.getByRole('button', { name: 'Send Message' }).click()

    for (const message of ['Name is required', 'Email is required', 'Please select a service', 'Message is required']) {
      await expect(page.getByText(message)).toBeVisible()
    }
    await expect(page.getByLabel('Name *')).toBeFocused()

    await page.getByLabel('Name *').fill('John')
    await expect(page.getByText('Name is required')).toBeHidden()
    await page.getByLabel('Email *').fill('john@example')
    await expect(page.getByText('Invalid email address')).toBeVisible()
    expect(bodies).toEqual([])
  })

  test('refuses blank text, and accepts an address with an apostrophe', async ({ page }) => {
    const bodies = await mockApi(page)
    await fillForm(page)
    await page.getByLabel('Name *').fill('   ')
    await page.getByLabel('Email *').fill("o'brien@example.com")
    await page.getByRole('button', { name: 'Send Message' }).click()
    await expect(page.getByText('Name is required')).toBeVisible()
    await expect(page.getByText('Invalid email address')).toBeHidden()
    expect(bodies).toEqual([])
  })

  test('shows progress while sending and blocks a second click', async ({ page }) => {
    let answer = () => {}
    await page.route('**/api/contact', async (route) => {
      await new Promise<void>((resolve) => (answer = resolve))
      await route.fulfill({ json: {} })
    })
    await fillForm(page)
    await page.getByRole('button', { name: 'Send Message' }).click()
    await expect(page.getByRole('button', { name: 'Sending...' })).toBeDisabled()
    answer()
    await expect(page.getByRole('button', { name: 'Send Message' })).toBeEnabled()
  })

  test('explains a rate limit and a failure, and keeps what was typed', async ({ page }) => {
    await mockApi(page, 429, 502)
    await fillForm(page)
    await page.getByRole('button', { name: 'Send Message' }).click()
    await expect(page.getByRole('alert')).toHaveText('Rate limit exceeded')

    await page.getByRole('button', { name: 'Send Message' }).click()
    await expect(page.getByText('Something went wrong. Please try again or email us directly.')).toBeVisible()
    await expect(page.getByText('Rate limit exceeded')).toBeHidden()
    await expect(page.getByLabel('Name *')).toHaveValue('John Doe')
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('the form cannot put what was typed into the address', async ({ page }) => {
    await page.goto('/contact')
    await expect(page.getByRole('button', { name: 'Send Message' })).toBeDisabled()
  })
})

test('the endpoint itself refuses an invalid submission', async ({ request }) => {
  const response = await request.post('/api/contact', { data: { name: '' } })
  expect(response.status()).toBe(400)
})

test('the booking calendar loads only as the visitor nears it', async ({ page }) => {
  let requests = 0
  await page.route(/app\.cal\.com/, (route) => {
    requests++
    return route.fulfill({ contentType: 'text/javascript', body: 'window.calQueue = window.Cal.ns.consultation.q.map(([name]) => name)' })
  })
  await page.setViewportSize({ width: 390, height: 600 })
  await page.goto('/contact')
  await page.waitForLoadState('networkidle')
  expect(requests).toBe(0)

  await page.locator('#calendar').scrollIntoViewIfNeeded()
  await expect.poll(() => requests).toBe(1)
  await expect.poll(() => page.evaluate(() => (window as { calQueue?: string[] }).calQueue)).toEqual(['init', 'inline', 'ui'])
})
