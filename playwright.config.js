import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.js',
  workers: 1,
  timeout: 120000,
  expect: { timeout: 50000 },
  use: { baseURL: process.env.BASE_URL || 'http://127.0.0.1:5176', channel: 'chrome', headless: true },
  reporter: 'list',
})
