// Screenshots for the landing page and the link preview: node scripts/shots.js
import { copyFileSync, mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'
import { copy } from '../src/content/copy.js'
import { setLocale } from '../src/content/locale.js'

mkdirSync('../docs/screenshots', { recursive: true })
const server = await createServer({ server: { port: 4299, strictPort: true }, logLevel: 'error' })
await server.listen()
const base = 'http://localhost:4299'
const browser = await chromium.launch({ channel: 'msedge' })

async function page(width, height) {
  const context = await browser.newContext({ viewport: { width, height }, locale: 'ar', deviceScaleFactor: 1 })
  return context.newPage()
}

try {
  // The game in each language, for the landing page and the README.
  for (const lang of ['ar', 'en']) {
    setLocale(lang)
    mkdirSync(`public/shots/${lang}`, { recursive: true })
    const game = await page(1280, 760)
    await game.addInitScript((l) => localStorage.setItem('first-week/lang', l), lang)
    await game.goto(`${base}/play?seed=demo`)
    await game.getByTestId('clock').waitFor()
    await game.locator('.cm-content').first().waitFor()
    await game.screenshot({ path: `public/shots/${lang}/desk.png` })

    await game.getByRole('button', { name: copy.deploy }).first().click()
    await game.getByTestId('ticket-m2').click()
    await game.locator('.review').first().waitFor()
    await game.waitForTimeout(300)
    await game.screenshot({ path: `public/shots/${lang}/review.png` })

    await game.getByRole('button', { name: copy.endDay }).click()
    await game.getByRole('button', { name: copy.yes }).click().catch(() => {})
    await game.waitForTimeout(800)
    await game.screenshot({ path: `public/shots/${lang}/summary.png` })
    await game.context().close()
  }

  const landing = await page(1200, 630)
  await landing.goto(base)
  await landing.locator('.hero').waitFor()
  await landing.waitForTimeout(300)
  await landing.screenshot({ path: 'public/og.png' })

  // For the README.
  for (const lang of ['ar', 'en']) {
    const readme = await page(1280, 800)
    await readme.addInitScript((l) => localStorage.setItem('first-week/lang', l), lang)
    await readme.goto(base)
    await readme.locator('.hero').waitFor()
    await readme.waitForTimeout(300)
    await readme.screenshot({ path: `../docs/screenshots/landing-${lang}.png` })
  }
  for (const name of ['desk', 'review', 'summary']) copyFileSync(`public/shots/en/${name}.png`, `../docs/screenshots/${name}.png`)
} finally {
  await browser.close()
  await server.close()
}
