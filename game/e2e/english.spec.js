import { expect, test } from '@playwright/test'
import { siteCopy } from '../src/site/copy.js'

const ARABIC = /[؀-ۿ]/

test('English chosen on the landing page: the game is English too', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: siteCopy.ar.otherLang }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.goto('/play')
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
  await expect(page.getByTestId('clock')).toHaveText('09:00')
  await expect(page.getByText('Kangaroo Express', { exact: false }).first()).toBeVisible()
  // The language button is the one Arabic word on the page, on purpose.
  const text = (await page.locator('body').innerText()).replace(siteCopy.en.otherLang, '')
  expect(text.match(new RegExp(`.{0,20}${ARABIC.source}.{0,20}`, 'g')) ?? []).toEqual([])
})

test('switching language inside the game keeps the day', async ({ page }) => {
  await page.goto('/play')
  await expect(page.getByTestId('clock')).toHaveText('09:00')
  await page.getByRole('button', { name: siteCopy.ar.otherLang }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByTestId('day')).toHaveText('Monday')
  await expect(page.getByTestId('clock')).toHaveText('09:00')
  await page.getByRole('button', { name: siteCopy.en.otherLang }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
})
