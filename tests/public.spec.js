import { test, expect } from '@playwright/test'
import { existsSync } from 'node:fs'
const routes = [
  'dashboard',
  'crop-recommendation',
  'disease-detection',
  'weather',
  'market-prices',
  'fertilizer-prices',
  'news',
  'chatbot',
  'sensors',
  'profile',
  'settings',
]
test('public navigation and page widths', async ({ page }) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page).toHaveURL(/dashboard$/)
  for (const route of routes) {
    await page.setViewportSize({ width: 1440, height: 980 })
    await page.locator('nav a[href="/' + route + '"]').click()
    await expect(page.locator('main h1, main h2').first()).toBeVisible()
    if (route === 'dashboard') {
      await expect(page.getByText(/Open-Meteo/)).toBeVisible()
      await expect(page.locator('main').getByText(/APMC/).first()).toBeVisible()
      await expect(page.locator('main a[href^="https://news.google.com"]').first()).toBeVisible()
      await page.screenshot({ path: '.local/dashboard.png', fullPage: true })
    }
    if (route === 'weather') await expect(page.getByText('Current Weather')).toBeVisible()
    if (route === 'market-prices') await expect(page.locator('tbody tr').first()).toBeVisible()
    if (route === 'fertilizer-prices') await expect(page.getByText('Neem coated urea')).toBeVisible()
    if (route === 'news') {
      await expect(page.locator('a[href^="https://news.google.com"]').first()).toBeVisible()
      await page.getByText('Government Schemes').click()
      await expect(page.getByText('PM-KISAN')).toBeVisible()
    }
    for (const width of [1440, 1024, 768, 375]) {
      await page.setViewportSize({ width, height: 880 })
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
      )
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      )
      expect.soft(overflow, route + ' at ' + width).toBeLessThanOrEqual(1)
    }
  }
  expect(errors).toEqual([])
  await page.getByLabel('Open menu').click()
  await page.locator('nav a[href="/profile"]').click()
  await page.getByLabel('Display name').fill('Test farmer')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await page.getByLabel('City in India').fill('Delhi')
  await page.getByText('Find city').click()
  await page.locator('button.link').filter({ hasText: 'Save' }).click()
  await page.getByLabel('Toggle theme').click()
  await page.getByText('हिन्दी', { exact: true }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi')
  await expect(page.getByLabel('नाम', { exact: true })).toHaveValue('Test farmer')
  await expect(page.getByLabel('भारत में शहर')).toHaveValue('Delhi')
  await page.goto('/weather')
  await expect(page.getByText('वर्तमान मौसम')).toBeVisible()
  await page.screenshot({ path: '.local/mobile.png', fullPage: true })
})
test('crop comparison, price filters, chat and actual public sensor', async ({ page }) => {
  await page.goto('/crop-recommendation')
  for (const [name, value] of Object.entries({
    N: 90,
    P: 42,
    K: 43,
    temperature: 20.88,
    humidity: 82,
    ph: 6.5,
    rainfall: 203,
  }))
    await page.locator('input[name="' + name + '"]').fill(String(value))
  await page.getByRole('button', { name: 'Compare crops' }).click()
  await expect(page.locator('main h2')).toHaveText('rice')
  await page.locator('main select').last().selectOption('maize')
  await page.getByText('Compare ranges').click()
  await expect(page.getByText(/maize · observed/)).toBeVisible()
  await page.goto('/market-prices')
  await page.getByLabel('Select Crop').selectOption('Rice')
  await expect(page.getByText(/APMC · Rice/)).toBeVisible()
  await page.getByText('7 days', { exact: true }).click()
  await expect(page.locator('tbody tr').first()).toBeVisible()
  await page.goto('/chatbot')
  await page.getByText('Weather today', { exact: true }).click()
  const response = page.waitForResponse((r) => r.url().includes('/api/chatbot/message'))
  await page.getByLabel('Send', { exact: true }).click()
  expect((await response).status()).toBe(200)
  await expect(page.locator('main').getByText(/°C/)).toBeVisible()
  await page.goto('/sensors')
  await page.getByLabel('Channel ID').fill('9')
  await page.getByRole('button', { name: 'Add New Sensor' }).click()
  await expect(page.getByText('Outside Temperature')).toBeVisible()
  await page.getByText('Channel 9', { exact: false }).click()
  await expect(page.getByText('Refresh readings')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Outside Temperature')).toBeVisible()
})
test('valid leaf file and invalid file feedback', async ({ page }) => {
  test.skip(!existsSync('.local/leaf.jpg'), 'Download the labeled sample first')
  await page.goto('/disease-detection')
  const input = page.locator('input[type=file]')
  await input.setInputFiles({ name: 'bad.txt', mimeType: 'text/plain', buffer: Buffer.from('bad') })
  await expect(page.getByRole('alert')).toBeVisible()
  await input.setInputFiles('.local/leaf.jpg')
  await page.getByRole('button', { name: 'Analyze Image' }).click()
  await expect(page.locator('main h3').first()).toHaveText('Tomato healthy')
  await page.getByText('Remove Image').click()
  await expect(page.getByText('Upload Image')).toBeVisible()
})
