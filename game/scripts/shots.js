// Screenshots for the landing page and the link preview: node scripts/shots.js
import { chromium } from '@playwright/test'
import { createServer } from 'vite'

const server = await createServer({ server: { port: 4299, strictPort: true }, logLevel: 'error' })
await server.listen()
const base = 'http://localhost:4299'
const browser = await chromium.launch({ channel: 'msedge' })

async function page(width, height) {
  const context = await browser.newContext({ viewport: { width, height }, locale: 'ar', deviceScaleFactor: 1 })
  return context.newPage()
}

try {
  const game = await page(1280, 760)
  await game.goto(`${base}/play?seed=demo`)
  await game.getByTestId('clock').waitFor()
  await game.locator('.cm-content').first().waitFor()
  await game.screenshot({ path: 'public/shots/desk.png' })

  await game.getByRole('button', { name: 'Deploy' }).first().click()
  await game.getByTestId('ticket-m2').click()
  await game.locator('.review').first().waitFor()
  await game.waitForTimeout(300)
  await game.screenshot({ path: 'public/shots/review.png' })

  await game.getByRole('button', { name: 'أنهِ اليوم' }).click()
  await game.getByRole('button', { name: 'نعم' }).click().catch(() => {})
  await game.waitForTimeout(800)
  await game.screenshot({ path: 'public/shots/summary.png' })

  const landing = await page(1200, 630)
  await landing.goto(base)
  await landing.locator('.hero').waitFor()
  await landing.waitForTimeout(300)
  await landing.screenshot({ path: 'public/og.png' })
} finally {
  await browser.close()
  await server.close()
}
