import { expect, test } from '@playwright/test'
import { copy } from '../src/content/copy.js'

const button = (page, name) => page.getByRole('button', { name, exact: true })
const meter = async (page, name) => Number(await page.getByRole('meter', { name }).getAttribute('aria-valuenow'))
const summary = (page, day) => page.getByRole('heading', { name: copy.summaryTitle(copy.dayNames[day - 1]) })

async function endDay(page, day) {
  await button(page, copy.endDay).click()
  await button(page, copy.yes).click()
  await expect(summary(page, day)).toBeVisible()
}

test('من الإثنين إلى الثلاثاء: الثقة تتعافى جزئيًا', async ({ page }) => {
  await page.goto('/play?seed=demo')
  await expect(page.getByTestId('day')).toHaveText(copy.dayNames[0])
  await endDay(page, 1)
  await button(page, copy.nextDayOf(copy.dayNames[1])).click()

  await expect(page.getByTestId('day')).toHaveText(copy.dayNames[1])
  await expect(page.getByTestId('clock')).toHaveText('09:00')
  // Three unfinished tickets cost 15 trust; the morning gives half of it back.
  expect(await meter(page, copy.trust)).toBe(53)
  expect(await meter(page, copy.satisfaction)).toBe(70)
})

test('إعادة يوم الثلاثاء تبدأ من صباح الثلاثاء', async ({ page }) => {
  await page.goto('/play?seed=demo')
  await endDay(page, 1)
  await button(page, copy.nextDayOf(copy.dayNames[1])).click()
  await endDay(page, 2)
  await button(page, copy.replay).click()
  await expect(page.getByTestId('day')).toHaveText(copy.dayNames[1])
  expect(await meter(page, copy.trust)).toBe(53)
})

test('بعد الجمعة: ملخص الأسبوع ثم أسبوع جديد', async ({ page }) => {
  await page.goto('/play?seed=demo')
  for (let day = 1; day < 5; day++) {
    await endDay(page, day)
    await button(page, copy.nextDayOf(copy.dayNames[day])).click()
  }
  await endDay(page, 5)
  const week = page.getByRole('region', { name: copy.weekTitle })
  for (const name of copy.dayNames) await expect(week).toContainText(name)
  await expect(button(page, copy.nextDayOf(copy.dayNames[0]))).toHaveCount(0)

  await button(page, copy.newWeek).click()
  await expect(page.getByTestId('day')).toHaveText(copy.dayNames[0])
  expect(await meter(page, copy.trust)).toBe(60)
})

test('الحفظ يبقى بعد إعادة التحميل في منتصف الأسبوع', async ({ page }) => {
  await page.goto('/play?seed=demo')
  await endDay(page, 1)
  await button(page, copy.nextDayOf(copy.dayNames[1])).click()
  await page.reload()
  await expect(page.getByTestId('day')).toHaveText(copy.dayNames[1])
})

test('الخميس: طلب غامض رابعًا، وسؤال صاحبه قبل الكود', async ({ page }) => {
  await page.goto('/play?seed=demo')
  for (let day = 1; day < 4; day++) {
    await endDay(page, day)
    await button(page, copy.nextDayOf(copy.dayNames[day])).click()
  }
  await expect(page.getByTestId('day')).toHaveText(copy.dayNames[3])

  // Ship the bug and wave the PR through, to reach the third ticket.
  await button(page, copy.deploy).click()
  await page.getByRole('button', { name: /^افتح: / }).click()
  await button(page, copy.approve).click()
  await page.getByRole('button', { name: /^افتح: / }).click()
  await expect(page.locator('.label__kind')).toHaveText(copy.kinds.vague)

  const clock = await page.getByTestId('clock').textContent()
  const first = page.locator('.questions__ask button').first()
  const question = (await first.textContent()).replace(/\s*\d+ د.*$/, '').trim()
  await first.click()
  await expect(page.locator('.questions__answers dt')).toHaveText(question)
  await expect(page.locator('.questions__ask button')).toHaveCount(2)
  await expect(page.getByRole('log')).toContainText(copy.youAsked(question))
  await expect(page.getByTestId('clock')).not.toHaveText(clock)

  await endDay(page, 4)
  await expect(page.locator('.summary__question')).toContainText(copy.kinds.vague)
})
