import { expect, test } from 'vitest'
import { hiddenChecks, visibleChecks } from '../src/content/checks.js'
import { projectFiles } from '../src/content/project/index.js'
import { runInNode } from '../src/runner/nodeRun.js'

test('أحد عشر ملفًا بنهايات أسطر LF', () => {
  expect(Object.keys(projectFiles).sort()).toEqual(
    ['cart', 'checkout', 'discount', 'money', 'orders', 'payment', 'quotes', 'retry', 'sessions', 'shipping', 'stock'].map(
      (n) => `${n}.js`,
    ),
  )
  expect(Object.values(projectFiles).join('')).not.toContain('\r')
})

test('كل الفحوص تنجح على الكود السليم', async () => {
  const r = await runInNode({ files: projectFiles, checks: [...visibleChecks, ...hiddenChecks] })
  expect(r.checks.filter((c) => c.status !== 'pass')).toEqual([])
  expect(r.status).toBe('done')
})

test('معرفات فريدة وأسماء عربية غير فارغة', () => {
  const all = [...visibleChecks, ...hiddenChecks]
  expect(new Set(all.map((c) => c.id)).size).toBe(all.length)
  for (const c of all) expect(c.name).toMatch(/[؀-ۿ]/)
})

test('لكل ملف فحص ظاهر', () => {
  for (const file of Object.keys(projectFiles))
    expect(visibleChecks.some((c) => c.source.includes(`./${file}`)), file).toBe(true)
})

test('الفحوص الخفية الإلزامية موجودة', () =>
  expect(hiddenChecks.map((c) => c.id)).toEqual(
    expect.arrayContaining([
      'discount-original-untouched',
      'add-original-untouched',
      'free-from-zero',
      'qty-zero-removes',
      'declined-not-paid',
      'no-double-charge',
    ]),
  ))

// A playtester stopped the second discount with a guard that remembers the last cart.
// Even when it copies, remembering by cart answers a new percent with the old price.
test('الخصم يرفض حلًّا يحفظ آخر سلة', async () => {
  const guarded = `const { round2 } = require('./money.js')
let last = null
let lastResult = null
function applyDiscount(cart, percent) {
  if (last === cart) return lastResult
  const factor = 1 - percent / 100
  last = cart
  lastResult = { ...cart, items: cart.items.map((item) => ({ ...item, price: round2(item.price * factor) })) }
  return lastResult
}
module.exports = { applyDiscount }
`
  const check = hiddenChecks.find((c) => c.id === 'discount-original-untouched')
  const r = await runInNode({ files: { ...projectFiles, 'discount.js': guarded }, checks: [check] })
  expect(r.checks[0].status).toBe('fail')
})

test('لكل فحص عَرَض خطوة عربية لكل تحقق', async () => {
  const { sites } = await import('../src/content/patterns.js')
  for (const id of new Set(sites.map((s) => s.symptomCheckId).filter(Boolean))) {
    const check = hiddenChecks.find((c) => c.id === id)
    expect(check.steps?.length, id).toBe(check.source.match(/\bassert\.\w+\(/g).length)
    for (const step of check.steps) expect(step, id).toMatch(/[؀-ۿ]/)
  }
})
