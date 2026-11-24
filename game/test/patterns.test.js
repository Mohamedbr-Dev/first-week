import { diffLines } from 'diff'
import { describe, expect, test } from 'vitest'
import { hiddenChecks, visibleChecks } from '../src/content/checks.js'
import { patterns, sites } from '../src/content/patterns.js'
import { projectFiles } from '../src/content/project/index.js'
import { applySite } from '../src/engine/mutate.js'
import { runInNode } from '../src/runner/nodeRun.js'

// Two correct fixes per site, worded differently from the original code.
const fixes = {
  'bug-discount': {
    'حلقة تبني مصفوفة': (s) =>
      s.replace(
        /for \(const item of cart\.items\) \{[\s\S]*?return cart\n/,
        `const items = []
  for (const item of cart.items) items.push(Object.assign({}, item, { price: round2(item.price * factor) }))
  return { items }
`,
      ),
    'نسخ عميق أولًا': (s) =>
      s.replace(
        'function applyDiscount(cart, percent) {',
        'function applyDiscount(original, percent) {\n  const cart = structuredClone(original)',
      ),
  },
  'bug-additem': {
    concat: (s) =>
      s.replace(
        /cart\.items\.push\(\{ \.\.\.item \}\)\n\s*return cart/,
        'return Object.assign({}, cart, { items: cart.items.concat([item]) })',
      ),
    'نسخ السلة قبل push': (s) =>
      s.replace('cart.items.push', 'cart = { ...cart, items: cart.items.slice() }\n  cart.items.push'),
  },
  'pr-shipping': {
    'مقارنة بـ undefined': (s) =>
      s.replace(
        'settings.freeFrom || DEFAULT_FREE_FROM',
        'settings.freeFrom === undefined ? DEFAULT_FREE_FROM : settings.freeFrom',
      ),
    'قيمة افتراضية بالتفكيك': (s) =>
      s.replace(
        'settings.freeFrom || DEFAULT_FREE_FROM',
        '(({ freeFrom = DEFAULT_FREE_FROM }) => freeFrom)(settings)',
      ),
  },
  'pr-setqty': {
    'قيمة افتراضية للمعامل': (s) =>
      s.replace('function setQty(cart, id, qty) {', 'function setQty(cart, id, qty = 1) {').replace('qty || 1', 'qty'),
    typeof: (s) => s.replace('qty || 1', "typeof qty === 'number' ? qty : 1"),
  },
  'inc-await': {
    'إرجاع السلسلة': (s) =>
      s.replace(
        /chargeOnce\(order, gateway, ledger\)\n\s*return \{ \.\.\.order, status: 'paid' \}/,
        "return chargeOnce(order, gateway, ledger).then(() => ({ ...order, status: 'paid' }))",
      ),
    'متغير منتظَر': (s) => s.replace('  chargeOnce(', '  const receipt = await chargeOnce('),
  },
  'inc-double': {
    'شرط معكوس': (s) =>
      s
        .replace('const receipt = await', 'if (!ledger.has(order.id)) {\n  const receipt = await')
        .replace(
          'return { orderId: order.id, receipt }',
          'return { orderId: order.id, receipt }\n  }\n  return { orderId: order.id }',
        ),
    'عودة مبكرة فارغة': (s) =>
      s.replace('const receipt = await', 'if (ledger.has(order.id)) return null\n  const receipt = await'),
  },
}

describe('إصلاحات بديلة صحيحة', () => {
  for (const site of sites)
    for (const [label, fix] of Object.entries(fixes[site.id]))
      test(`${site.id} يقبل: ${label}`, async () => {
        const broken = applySite(projectFiles, site).files
        const source = fix(broken[site.file])
        expect(source, 'الإصلاح يجب أن يغيّر الكود').not.toBe(broken[site.file])

        const files = { ...broken, [site.file]: source }
        const r = await runInNode({ files, checks: [...visibleChecks, ...hiddenChecks] })
        expect(r.syntax).toBeUndefined()
        expect(r.status).toBe('done')
        expect(r.checks.filter((c) => c.status === 'fail')).toEqual([])
      })
})

test('كل موقع له نمط معروف', () => {
  for (const s of sites) expect(patterns.some((p) => p.id === s.patternId), s.id).toBe(true)
})

test('لكل نوع وصعوبة مطلوبة موقع', () => {
  const have = sites.map((s) => `${s.kind}${s.difficulty}`)
  expect(have).toEqual(expect.arrayContaining(['bug1', 'pr1', 'pr2', 'incident1', 'incident2']))
})

test('PR يضيف 4 أسطر على الأقل، والسطر المعيب منها', () => {
  for (const site of sites.filter((s) => s.kind === 'pr')) {
    const { files, faultyLines } = applySite(projectFiles, site)
    const added = []
    let line = 1
    for (const part of diffLines(site.prBefore, files[site.file])) {
      if (part.removed) continue
      for (const text of part.value.replace(/\n$/, '').split('\n')) {
        if (part.added && text.trim()) added.push(line)
        line++
      }
    }
    expect(added.length, site.id).toBeGreaterThanOrEqual(4)
    expect(added).toContain(faultyLines[0].line)
  }
})
