import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { copy } from '../src/content/copy.js'

// The rest of a project file, from `marker` on: a rewrite of one function keeps the others.
const restOf = (file, marker) =>
  marker + readFileSync(new URL(`../src/content/project/${file}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n').split(marker)[1]
const discountRest = restOf('discount.js', '// Items bought')

// Seed chosen so the first mission is bug-discount; a clean solve then gives
// pr-setqty and inc-double.
const SEED = 'demo'

const problems = []
test.beforeEach(async ({ page, baseURL }) => {
  problems.length = 0
  page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`))
  page.on('pageerror', (e) => problems.push(`page: ${e.message}`))
  page.on('request', (r) => {
    const url = r.url()
    if (!/^(blob|data|about):/.test(url) && !url.startsWith(baseURL)) problems.push(`network: ${url}`)
  })
})

const open = (page, seed = SEED) => page.goto(`/play?seed=${seed}`)
const button = (page, name) => page.getByRole('button', { name, exact: true })
const clock = (page) => page.getByTestId('clock').innerText()
const meter = async (page, name) => Number(await page.getByRole('meter', { name }).getAttribute('aria-valuenow'))
const ticket = (page, id) => page.getByTestId(`ticket-${id}`)
const editor = (page) => page.locator('.cm-content')

async function openFile(page, file) {
  await page.getByRole('tab', { name: file, exact: true }).click()
}
async function setCode(page, source) {
  await editor(page).click()
  await page.keyboard.press('Control+A')
  await page.keyboard.insertText(source)
}

const fixedDiscount = `const { round2 } = require('./money.js')
function applyDiscount(cart, percent) {
  const factor = 1 - percent / 100
  return { ...cart, items: cart.items.map((item) => ({ ...item, price: round2(item.price * factor) })) }
}
${discountRest}`
const fixedPayment = `const { withRetry } = require('./retry.js')
async function chargeOnce(order, gateway, ledger) {
  if (ledger.has(order.id)) return { orderId: order.id, repeated: true }
  const receipt = await withRetry(() => gateway.charge(order.total), 2)
  ledger.add(order.id)
  return { orderId: order.id, receipt }
}
module.exports = { chargeOnce }
`

async function solveFirst(page) {
  await openFile(page, 'discount.js')
  await setCode(page, fixedDiscount)
  await button(page, copy.deploy).click()
  await expect(page.getByText(copy.deployedTitle)).toBeVisible()
}

async function reviewWell(page) {
  await ticket(page, 'm2').click()
  await page.getByRole('button', { name: /qty \|\| 1/ }).click()
  await button(page, copy.requestChanges).click()
  await expect(page.getByText(copy.reviewedTitle)).toBeVisible()
}

test('اليوم كاملًا من أول تذكرة إلى الملخص', async ({ page }) => {
  await open(page)
  expect(await clock(page)).toBe('09:00')
  await openFile(page, 'discount.js')
  await setCode(page, fixedDiscount)
  await button(page, copy.run).click()
  await expect(page.getByText(copy.allPassed)).toBeVisible()
  expect(await clock(page)).toBe('09:05')
  await solveFirst(page)
  await reviewWell(page)

  await ticket(page, 'm3').click()
  await openFile(page, 'payment.js')
  await setCode(page, fixedPayment)
  await button(page, copy.deploy).click()

  await expect(page.getByRole('heading', { name: copy.summaryTitle(copy.dayNames[0]) })).toBeVisible()
  expect(await meter(page, copy.trust)).toBe(60 + 8 + 8 + 10)
  expect(await meter(page, copy.satisfaction)).toBe(70 + 8 + 8 + 10)
  await expect(page.getByText(copy.nothingBroken)).toBeVisible()
  await button(page, copy.replay).click()
  expect(await clock(page)).toBe('09:00')
  expect(problems).toEqual([])
})

test('النشر بلا إصلاح صامت ثم ينفجر', async ({ page }) => {
  await open(page)
  await button(page, copy.deploy).click()
  await expect(page.getByText(copy.deployedTitle)).toBeVisible()
  expect(await meter(page, copy.trust)).toBe(60)
  expect(await meter(page, copy.satisfaction)).toBe(70)
  await expect(ticket(page, 'm1')).toContainText(copy.status.deployed)

  await ticket(page, 'm2').click()
  for (let i = 0; i < 3; i++) await button(page, copy.ask).click()
  await button(page, copy.approve).click()
  await ticket(page, 'm3').click()
  await button(page, copy.run).click()
  await expect(ticket(page, 'm1')).toContainText(copy.status.open)
  expect(await meter(page, copy.trust)).toBe(52)
  await ticket(page, 'm1').click()
  await expect(page.getByText(copy.causeNote.symptom())).toBeVisible()
  expect(problems).toEqual([])
})

// A playtester's real attempt: it stops the second discount but still changes the cart.
const guardedDiscount = `const { round2 } = require('./money.js')
cart2={}
function applyDiscount(cart, percent) {
  if (cart2!=cart){
    const factor = 1 - percent / 100
    for (const item of cart.items) {
      item.price = round2(item.price * factor)
      cart2=cart
    }
    return cart
  }else{
    return cart
  }
}
${discountRest}`

test('حل جزئي ينفجر ويقول ما بقي', async ({ page }) => {
  await open(page)
  await openFile(page, 'discount.js')
  await setCode(page, guardedDiscount)
  await button(page, copy.deploy).click()
  await expect(page.getByText(copy.deployedTitle)).toBeVisible()

  await ticket(page, 'm2').click()
  for (let i = 0; i < 3; i++) await button(page, copy.ask).click()
  await button(page, copy.approve).click()
  await ticket(page, 'm3').click()
  await button(page, copy.run).click()
  await expect(ticket(page, 'm1')).toContainText(copy.status.open)
  await ticket(page, 'm1').click()
  const note = page.getByRole('alert').filter({ hasText: copy.causeNote.symptom() })
  await expect(note).toContainText('2 من 4')
  await expect(note).toContainText('السلة الأصلية تبقى بسعر 20 بعد الخصم.')
  expect(problems).toEqual([])
})

test('نقر مزدوج: فعل واحد وكلفة واحدة', async ({ page }) => {
  await open(page)
  await button(page, copy.run).dblclick()
  await expect(page.getByText(copy.allPassed)).toBeVisible()
  await page.waitForTimeout(600)
  expect(await clock(page)).toBe('09:05')
  await button(page, copy.deploy).dblclick()
  await expect(page.getByText(copy.deployedTitle)).toBeVisible()
  await page.waitForTimeout(600)
  expect(await clock(page)).toBe('09:15')
})

test('Ctrl+Enter يشغّل، و«جرّب» يطبع', async ({ page }) => {
  await open(page)
  await openFile(page, copy.snippetTab)
  await setCode(page, "console.log('مرحبا', 1 + 1)")
  await page.keyboard.press('Control+Enter')
  await expect(page.getByTestId('output')).toContainText('مرحبا 2')
  await expect.poll(() => clock(page)).toBe('09:05')
})

test('يمكن إعادة إنتاج الخطأ في «جرّب»', async ({ page }) => {
  await open(page)
  await openFile(page, copy.snippetTab)
  await setCode(
    page,
    "const { applyDiscount } = require('./discount.js')\nconst cart = { items: [{ id: 't', price: 20, qty: 1 }] }\napplyDiscount(cart, 10)\nconsole.log('original', cart.items[0].price)",
  )
  await button(page, copy.runSnippet).click()
  await expect(page.getByTestId('output')).toContainText('original 18')
})

test('خطأ نحوي: السطر ظاهر، بلا كلفة، والنشر ممنوع', async ({ page }) => {
  await open(page)
  await openFile(page, 'money.js')
  await setCode(page, 'const a = 1\nconst b = ;')
  await button(page, copy.run).click()
  await expect(page.getByText(copy.syntaxError('money.js', 2))).toBeVisible()
  await button(page, copy.deploy).click()
  await expect(page.getByText(copy.deployBlocked)).toBeVisible()
  expect(await clock(page)).toBe('09:00')
  await expect(ticket(page, 'm1')).toContainText(copy.status.open)
})

test('حلقة لانهائية: رسالة، بلا كلفة، واللعبة حية', async ({ page }) => {
  await open(page)
  await openFile(page, copy.snippetTab)
  await setCode(page, 'while (true) {}')
  await button(page, copy.runSnippet).click()
  await expect(page.getByText(copy.timeout.replaceAll('`', ''))).toBeVisible()
  expect(await clock(page)).toBe('09:00')
  await button(page, copy.ask).click()
  await expect.poll(() => clock(page)).toBe('09:15')
})

test('ملف ممسوح: فحوص فاشلة والواجهة سليمة', async ({ page }) => {
  await open(page)
  await openFile(page, 'money.js')
  await setCode(page, ' ')
  await button(page, copy.run).click()
  await expect(page.getByText(/round2 is not a function/).first()).toBeVisible()
  expect(problems).toEqual([])
})

test('إعادة التحميل تحفظ الكود والوقت والنتيجة المنتظرة', async ({ page }) => {
  await open(page)
  await button(page, copy.deploy).click()
  await expect(page.getByText(copy.deployedTitle)).toBeVisible()
  await page.reload()
  expect(await clock(page)).toBe('09:10')
  await expect(ticket(page, 'm1')).toContainText(copy.status.deployed)
  await ticket(page, 'm2').click()
  await button(page, copy.approve).click()
  await ticket(page, 'm3').click()
  await openFile(page, 'stock.js')
  await setCode(page, '// my edit')
  await page.reload()
  await ticket(page, 'm3').click()
  await openFile(page, 'stock.js')
  await expect(editor(page)).toHaveText('// my edit')
  await button(page, copy.ask).click()
  await button(page, copy.ask).click()
  await button(page, copy.ask).click()
  await button(page, copy.run).click()
  await expect(ticket(page, 'm1')).toContainText(copy.status.open)
})

test('التراجع يغلق الحادثة', async ({ page }) => {
  await open(page)
  await solveFirst(page)
  await reviewWell(page)
  await ticket(page, 'm3').click()
  await button(page, copy.rollback).click()
  await expect(page.getByRole('heading', { name: copy.summaryTitle(copy.dayNames[0]) })).toBeVisible()
  expect(await meter(page, copy.satisfaction)).toBe(70 + 8 + 8 - 4)
})

test('طلب تعديل بلا تعليم ممنوع', async ({ page }) => {
  await open(page)
  await solveFirst(page)
  await ticket(page, 'm2').click()
  await button(page, copy.requestChanges).click()
  await expect(page.getByText(copy.needMark)).toBeVisible()
  await expect(ticket(page, 'm2')).toContainText(copy.status.open)
})

test('إنهاء اليوم يطلب تأكيدًا', async ({ page }) => {
  await open(page)
  await button(page, copy.endDay).click()
  await expect(page.getByText(copy.confirmEndDay)).toBeVisible()
  await button(page, copy.cancel).click()
  await expect(page.getByText(copy.confirmEndDay)).toBeHidden()
  await button(page, copy.endDay).click()
  await button(page, copy.yes).click()
  await expect(page.getByRole('heading', { name: copy.summaryTitle(copy.dayNames[0]) })).toBeVisible()
})

test('تخزين محظور: اليوم يُلعب والتنبيه ظاهر', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('denied', 'SecurityError')
      },
    }),
  )
  await open(page)
  await expect(page.getByText(copy.noStorage)).toBeVisible()
  await solveFirst(page)
  expect(problems).toEqual([])
})

test('حفظ تالف: تنبيه ونسخة احتياطية', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('first-week/save', '{oops'))
  await open(page)
  await expect(page.getByText(copy.corruptSave)).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('first-week/backup'))).toBe('{oops')
})

test('تبويبان: الأول يتوقف عن الحفظ وينبّه', async ({ page, context }) => {
  await open(page)
  const second = await context.newPage()
  await open(second)
  await button(second, copy.ask).click()
  await expect.poll(() => clock(second)).toBe('09:15')
  await expect(page.getByText(copy.otherTab)).toBeVisible()
  await button(page, copy.deploy).click()
  await expect(page.getByText(copy.deployedTitle)).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('first-week/save')))
  expect(saved.missions.m1.status).toBe('open')
})

test('رابط ببذرة أخرى لا يمحو يومًا جاريًا بصمت', async ({ page }) => {
  await open(page)
  await button(page, copy.ask).click()
  await expect.poll(() => clock(page)).toBe('09:15')
  await open(page, 'another')
  expect(await clock(page)).toBe('09:00')
  const backup = await page.evaluate(() => JSON.parse(localStorage.getItem('first-week/backup')))
  expect(backup).toMatchObject({ seed: SEED, minutes: 555 })
})

test('تصدير ثم استيراد', async ({ page }) => {
  await open(page)
  await button(page, copy.ask).click()
  await expect.poll(() => clock(page)).toBe('09:15')
  const download = page.waitForEvent('download')
  await page.getByText(copy.saveFile).click()
  await button(page, copy.exportSave).click()
  const path = await (await download).path()
  await button(page, copy.ask).click()
  await expect.poll(() => clock(page)).toBe('09:30')
  await page.getByLabel(copy.importSave).setInputFiles(path)
  await expect.poll(() => clock(page)).toBe('09:15')
  await page.getByLabel(copy.importSave).setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('nope') })
  await expect(page.getByText(copy.importFailed)).toBeVisible()
  expect(await clock(page)).toBe('09:15')
})

for (const width of [375, 768, 1280]) {
  test(`لا تمرير أفقي عند ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await open(page)
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(await overflow()).toBeLessThanOrEqual(0)
    if (width < 900)
      for (const name of Object.values(copy.tabs)) {
        await page.getByRole('tab', { name, exact: true }).click()
        expect(await overflow(), name).toBeLessThanOrEqual(0)
      }
  })
}

test('اسأل سلمى عن function: خمس دقائق وشرح يبقى', async ({ page }) => {
  await open(page)
  await openFile(page, 'discount.js')
  const ask = page.locator('.explain__ask').getByRole('button', { name: /applyDiscount/ })
  await ask.click()
  await expect.poll(() => clock(page)).toBe('09:05')
  const answers = page.getByRole('definition')
  await expect(answers).toContainText('صفحة السلة تستدعيها')
  await expect(ask).toHaveCount(0)
  await expect(page.locator('.message').last()).toContainText('applyDiscount')
  expect(problems).toEqual([])
})

test('في مراجعة الـ PR أيضًا: اسأل سلمى عن function', async ({ page }) => {
  await open(page)
  // An unfixed deploy gives the shipping PR.
  await button(page, copy.deploy).click()
  await ticket(page, 'm2').click()
  const before = await clock(page)
  const ask = page.locator('.explain__ask').getByRole('button', { name: /shippingFee/ })
  await ask.click()
  await expect.poll(() => clock(page)).not.toBe(before)
  await expect(page.getByRole('definition')).toContainText('كل متجر يستطيع اختيار حده')
  await expect(ask).toHaveCount(0)
  expect(problems).toEqual([])
})
