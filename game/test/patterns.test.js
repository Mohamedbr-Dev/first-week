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
  'bug-last-unit': {
    'مقارنة معكوسة': (s) => s.replace('if (available <= qty) {', 'if (qty > available) {'),
    'طرح ثم مقارنة': (s) => s.replace('if (available <= qty) {', 'if (available - qty < 0) {'),
  },
  'bug-reserve-all': {
    'إعادة رمي الخطأ': (s) => s.replace("console.log('skipped', item.id, error.message)", 'throw error'),
    'خطأ جديد بالرسالة نفسها': (s) =>
      s.replace(
        "console.log('skipped', item.id, error.message)",
        "console.log('skipped', item.id, error.message)\n      throw new Error(error.message)",
      ),
  },
  'bug-clear-early': {
    'الإفراغ بعد الدفع': (s) =>
      s.replace(
        '  carts.set(keyOf(customer), { ...cart, items: [] })\n  const receipt = await pay(cart)\n',
        '  const receipt = await pay(cart)\n  carts.set(keyOf(customer), { items: [] })\n',
      ),
    'إرجاع السلة عند الفشل': (s) =>
      s.replace(
        '  const receipt = await pay(cart)\n',
        '  let receipt\n  try {\n    receipt = await pay(cart)\n  } catch (error) {\n    carts.set(keyOf(customer), cart)\n    throw error\n  }\n',
      ),
  },
  'pr-service-fee': {
    'علامة +': (s) => s.replace('const service = settings.serviceFee ?? 0', 'const service = +(settings.serviceFee ?? 0)'),
    parseFloat: (s) => s.replace('const service = settings.serviceFee ?? 0', 'const service = parseFloat(settings.serviceFee) || 0'),
  },
  'pr-quote-cache': {
    'دمج بفاصل': (s) => s.replace('const key = city', "const key = city + '|' + kilos"),
    'JSON مفتاحًا': (s) => s.replace('const key = city', 'const key = JSON.stringify([city, Number(kilos)])'),
  },
  'pr-ledger-early': {
    'حذف عند الفشل': (s) =>
      s.replace(
        '  const receipt = await withRetry(() => gateway.charge(order.total), 2)\n',
        '  let receipt\n  try {\n    receipt = await withRetry(() => gateway.charge(order.total), 2)\n  } catch (error) {\n    ledger.delete(order.id)\n    throw error\n  }\n',
      ),
    'التسجيل بعد النجاح': (s) =>
      s.replace(
        '  ledger.add(order.id)\n  const receipt = await withRetry(() => gateway.charge(order.total), 2)\n',
        '  const receipt = await withRetry(() => gateway.charge(order.total), 2)\n  ledger.add(order.id)\n',
      ),
  },
  'inc-retry-count': {
    'حد زائد واحد': (s) => s.replace('attempt < times', 'attempt < times + 1'),
    'العدّ من الصفر': (s) => s.replace('let attempt = 1; attempt < times', 'let attempt = 0; attempt < times'),
  },
  'inc-quote-text': {
    parseFloat: (s) => s.replace('const weight = kilos + PACKAGING_KG', 'const weight = parseFloat(kilos) + PACKAGING_KG'),
    'علامة +': (s) => s.replace('const weight = kilos + PACKAGING_KG', 'const weight = +kilos + PACKAGING_KG'),
  },
  'inc-retry-swallow': {
    'خطأ جديد': (s) => s.replace('  return undefined\n', '  throw new Error(lastError.message)\n'),
    'Promise مرفوض': (s) => s.replace('  return undefined\n', '  return Promise.reject(lastError)\n'),
  },
  'inc-shared-cart': {
    'المعرّف نصًا': (s) => s.replace('(customer) => customer.type', '(customer) => String(customer.id)'),
    'النوع والمعرّف': (s) => s.replace('(customer) => customer.type', '(customer) => `${customer.type}:${customer.id}`'),
  },
  'feat-bulk': {
    'حلقة بنسخ': (s) =>
      s.replace(
        '  // Not written yet.\n  return cart\n',
        '  const items = []\n  for (const item of cart.items) items.push(item.qty > 2 ? Object.assign({}, item, { price: round2(item.price - item.price / 10) }) : item)\n  return { items }\n',
      ),
    'خصم بـ applyDiscount': (s) =>
      s.replace(
        '  // Not written yet.\n  return cart\n',
        '  const items = cart.items.map((item) => (item.qty < 3 ? item : applyDiscount({ items: [item] }, 10).items[0]))\n  return { ...cart, items }\n',
      ),
  },
  'feat-minimum': {
    'شرط معكوس': (s) =>
      s.replace("  await chargeOnce(", "  if (!(order.total >= MIN_ORDER)) throw new Error('below minimum')\n  await chargeOnce("),
    'رقم صريح': (s) =>
      s.replace("    throw new Error('empty order')\n  }\n", "    throw new Error('empty order')\n  }\n  if (order.total < 5) throw new Error('below minimum')\n"),
  },
  'feat-price-text': {
    'تقريب ثم toFixed': (s) => s.replace('  return String(n)', "  return round2(n).toFixed(2) + ' TND'"),
    'Intl': (s) =>
      s.replace(
        '  return String(n)',
        "  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false }).format(round2(n)) + ' TND'",
      ),
  },
  'vague-loyal': {
    'شرط موجب': (s) =>
      s.replace('  // Not written yet.\n  return cart\n', '  return customer.orders >= 5 ? applyDiscount(cart, 10) : cart\n'),
    'أكبر من 4': (s) =>
      s.replace('  // Not written yet.\n  return cart\n', '  if (customer.orders > 4) return applyDiscount(cart, 10)\n  return cart\n'),
  },
  'vague-low-stock': {
    'حلقة': (s) =>
      s.replace('  return []', '  const low = []\n  for (const [id, qty] of Object.entries(stock)) if (qty >= 1 && qty < 4) low.push(id)\n  return low'),
    'entries وfilter': (s) =>
      s.replace('  return []', '  return Object.entries(stock).filter(([, qty]) => qty !== 0 && qty <= 3).map(([id]) => id)'),
  },
  'vague-cancel': {
    'قائمة المتأخر': (s) => s.replace('  return false', "  return !['shipped', 'delivered'].includes(order.status)"),
    'مقارنتان': (s) => s.replace('  return false', "  return order.status !== 'shipped' && order.status !== 'delivered'"),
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
