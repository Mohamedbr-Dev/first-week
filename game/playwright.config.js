import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  workers: 2,
  use: { baseURL: 'http://localhost:4199', channel: 'msedge', locale: 'ar' },
  webServer: {
    command: 'node e2e/server.js',
    url: 'http://localhost:4199/probe-hits',
    reuseExistingServer: false,
  },
})
