// Regression tests for the phase 1 review.
import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { copy } from '../src/content/copy.js'

// The rest of a project file, from `marker` on: a rewrite of one function keeps the others.
const restOf = (file, marker) =>
  marker + readFileSync(new URL(`../src/content/project/${file}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n').split(marker)[1]
const stockRest = restOf('stock.js', '// Products to order')
const discountRest = restOf('discount.js', '// Items bought')

const button = (page, name) => page.getByRole('button', { name, exact: true })
const clock = (page) => page.getByTestId('clock').innerText()
const ticket = (page, id) => page.getByTestId(`ticket-${id}`)
const openFile = (page, file) => page.getByRole('tab', { name: file, exact: true }).click()
async function setCode(page, source) {
  await page.locator('.cm-content').click()
  await page.keyboard.press('Control+A')
  await page.keyboard.insertText(source)
}
/** What a hand does: two clicks on one spot, some time apart. */
async function humanDoubleClick(page, locator, gap) {
  const box = await locator.boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down({ clickCount: 1 })
  await page.mouse.up({ clickCount: 1 })
  await page.waitForTimeout(gap)
  await page.mouse.down({ clickCount: 2 })
  await page.mouse.up({ clickCount: 2 })
  await page.waitForTimeout(700)
}

test.beforeEach(({ page }) => page.goto('/play?seed=demo'))

for (const gap of [100, 200, 300])
  test(`نقر مزدوج بشري على «شغّل» بفاصل ${gap}`, async ({ page }) => {
    await humanDoubleClick(page, button(page, copy.run), gap)
    expect(await clock(page)).toBe('09:05')
  })

test('نقر مزدوج على «اسأل» يكلف مرة', async ({ page }) => {
  await humanDoubleClick(page, button(page, copy.ask), 150)
  expect(await clock(page)).toBe('09:15')
})

test('إبقاء Ctrl+Enter مضغوطًا تشغيل واحد', async ({ page }) => {
  await page.locator('.cm-content').click()
  await page.keyboard.down('Control')
  for (let i = 0; i < 8; i++) {
    await page.keyboard.down('Enter') // repeats after the first
    await page.waitForTimeout(200)
  }
  await page.keyboard.up('Enter')
  await page.keyboard.up('Control')
  expect(await clock(page)).toBe('09:05')
})

test('إبقاء Enter على زر «اسأل» سؤال واحد', async ({ page }) => {
  await button(page, copy.ask).focus()
  for (let i = 0; i < 4; i++) await page.keyboard.down('Enter')
  await page.keyboard.up('Enter')
  expect(await clock(page)).toBe('09:15')
})

test('المغادرة المبكرة: الملخص يذكر الناقص ولا يمدح', async ({ page }) => {
  await button(page, copy.endDay).click()
  await button(page, copy.yes).click()
  await expect(page.getByRole('heading', { name: copy.unfinished })).toBeVisible()
  await expect(page.getByText(copy.nothingBroken)).toBeHidden()
})

test('أخبار اليوم تظهر في الملخص', async ({ page }) => {
  await button(page, copy.deploy).click()
  await expect(page.getByText(copy.deployedTitle)).toBeVisible()
  await button(page, copy.endDay).click()
  await button(page, copy.yes).click()
  await expect(page.getByRole('heading', { name: copy.news })).toBeVisible()
  await expect(page.locator('.message[data-mood="bad"]')).toHaveCount(1)
})

test('شاشة ضيقة: نتيجة النشر الممنوع ظاهرة', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.getByRole('tab', { name: copy.tabs.code, exact: true }).click()
  await openFile(page, 'money.js')
  await setCode(page, 'const = 1')
  await page.getByRole('tab', { name: copy.tabs.ticket, exact: true }).click()
  await button(page, copy.deploy).click()
  await expect(page.getByText(copy.deployBlocked)).toBeVisible()
})

test('كسر شيء آخر: الملاحظة تقول ما هو', async ({ page }) => {
  await openFile(page, 'discount.js')
  await setCode(
    page,
    `const { round2 } = require('./money.js')
function applyDiscount(cart, percent) {
  return { ...cart, items: cart.items.map((i) => ({ ...i, price: round2(i.price * (1 - percent / 100)) })) }
}
${discountRest}`,
  )
  await openFile(page, 'stock.js')
  await setCode(page, `function reserve(stock, id, qty) { return { ...stock, [id]: stock[id] - qty } }\n${stockRest}`)
  await button(page, copy.deploy).click()
  await ticket(page, 'm2').click()
  for (let i = 0; i < 3; i++) await button(page, copy.ask).click()
  await button(page, copy.approve).click()
  await ticket(page, 'm3').click()
  await button(page, copy.run).click()
  await ticket(page, 'm1').click()
  await expect(page.getByText(copy.causeNote.regression('لا حجز فوق المتوفر'))).toBeVisible()
})

test('لا دمج رموز في مراجعة PR', async ({ page }) => {
  await button(page, copy.deploy).click()
  await ticket(page, 'm2').click()
  for (const part of ['.review', '.review__text'])
    expect(await page.locator(part).first().evaluate((el) => getComputedStyle(el).fontVariantLigatures)).toBe('none')
})

test('خطأ من مؤقت يظهر للاعب', async ({ page }) => {
  await openFile(page, copy.snippetTab)
  await setCode(page, "setTimeout(() => { throw new Error('boom') })\nawait new Promise((r) => setTimeout(r, 30))")
  await button(page, copy.runSnippet).click()
  await expect(page.getByTestId('output')).toContainText('boom')
})

test('رابط ببذرة أخرى: تنبيه وزر رجوع، والرابط لا يتكرر بعد إعادة التحميل', async ({ page }) => {
  await button(page, copy.ask).click()
  await expect.poll(() => clock(page)).toBe('09:15')
  await page.goto('/play?seed=another')
  await expect(page.getByText(copy.replacedDay)).toBeVisible()
  expect(new URL(page.url()).search).toBe('')
  await button(page, copy.restoreDay).click()
  expect(await clock(page)).toBe('09:15')
  await page.reload()
  expect(await clock(page)).toBe('09:15')
})

test('تبويب قديم على رابط ببذرة لا يمحو يوم التبويب الآخر عند إعادة التحميل', async ({ page, context }) => {
  const second = await context.newPage()
  await second.goto('/play?seed=other')
  await button(second, copy.ask).click()
  await expect.poll(() => clock(second)).toBe('09:15')
  await page.reload()
  expect(await clock(page)).toBe('09:15')
})
