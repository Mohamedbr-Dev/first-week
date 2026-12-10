import { defineConfig } from '@playwright/test'

const API_PORT = 8199
const PYTHON = process.platform === 'win32' ? '.venv\\Scripts\\python' : '.venv/bin/python'

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  workers: 2,
  use: { baseURL: 'http://localhost:4199', channel: 'msedge', locale: 'ar' },
  webServer: [
    {
      command: 'node e2e/server.js',
      url: 'http://localhost:4199/probe-hits',
      reuseExistingServer: false,
      env: { VITE_API_URL: `http://localhost:${API_PORT}` },
    },
    {
      command: `${PYTHON} -m uvicorn app.main:app --port ${API_PORT}`,
      cwd: '../api',
      url: `http://localhost:${API_PORT}/api/health`,
      reuseExistingServer: false,
      env: {
        // Kept between runs: every test signs up with a new email.
        DATABASE_URL: 'sqlite+aiosqlite:///./e2e.db',
        JWT_SECRET: 'e2e-secret-that-is-long-enough-32b',
        ALLOWED_ORIGINS: 'http://localhost:4199',
        SIGNUP_LIMIT: '1000',
      },
    },
  ],
})
