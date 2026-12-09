import { expect, test } from '@playwright/test'
import { siteCopy } from '../src/site/copy.js'

const html = (page) => page.locator('html')

test('صفحة التعريف بالعربية، ثم بالإنجليزية بعد التبديل وإعادة التحميل', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: siteCopy.ar.brand })).toBeVisible()
  await expect(html(page)).toHaveAttribute('dir', 'rtl')
  await page.getByRole('button', { name: siteCopy.ar.otherLang }).click()
  await expect(page.getByRole('heading', { level: 1, name: siteCopy.en.brand })).toBeVisible()
  await expect(html(page)).toHaveAttribute('dir', 'ltr')
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: siteCopy.en.brand })).toBeVisible()
})

test('متصفح بالإنجليزية يرى الإنجليزية في أول زيارة', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'en-US' })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: siteCopy.en.brand })).toBeVisible()
  await context.close()
})

test('«جرّب الآن» يفتح اللعبة', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: siteCopy.ar.tryNow }).first().click()
  await expect(page).toHaveURL(/\/play$/)
  await expect(page.getByTestId('clock')).toHaveText('09:00')
})

test('اللعبة بالعربية ولو كان الموقع بالإنجليزية', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: siteCopy.ar.otherLang }).click()
  await page.goto('/play')
  await expect(html(page)).toHaveAttribute('dir', 'rtl')
  await expect(html(page)).toHaveAttribute('lang', 'ar')
  await expect(page.getByTestId('clock')).toBeVisible()
})

test('صور الصفحة تُحمَّل', async ({ page }) => {
  await page.goto('/')
  for (const img of await page.locator('.shots img').all()) {
    await img.scrollIntoViewIfNeeded()
    await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true)
  }
})

test('رابط غير معروف يعرض صفحة التعريف', async ({ page }) => {
  await page.goto('/nowhere')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})
