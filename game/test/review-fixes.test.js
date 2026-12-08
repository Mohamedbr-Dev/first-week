// Regression tests for the phase 1 review.
import { describe, expect, test } from 'vitest'
import { hiddenChecks, visibleChecks } from '../src/content/checks.js'
import { lineFor, lines } from '../src/content/characters.js'
import { copy } from '../src/content/copy.js'
import { sites } from '../src/content/patterns.js'
import { projectFiles } from '../src/content/project/index.js'
import { applySite } from '../src/engine/mutate.js'
import { createRng } from '../src/engine/rng.js'
import { runInNode } from '../src/runner/nodeRun.js'
import { messagesOf, symptomReport } from '../src/ui/messages.js'
import { newDay, reduce, summaryOf } from '../src/world/reducer.js'

const brokenBy = (id) => applySite(projectFiles, sites.find((s) => s.id === id)).files
const failures = async (files) =>
  (await runInNode({ files, checks: [...visibleChecks, ...hiddenChecks] })).checks.filter((c) => c.status === 'fail').map((c) => c.id)

const missions = [
  { id: 'm1', kind: 'bug', files: {}, hints: [], lesson: 'L', story: { from: 'yassine', subject: 'S1', body: 'B' } },
  { id: 'm2', kind: 'pr', files: {}, hints: [], lesson: 'L', story: { from: 'salma', subject: 'S2', body: 'B' } },
  { id: 'm3', kind: 'incident', files: {}, hints: [], lesson: 'L', story: { from: 'yassine', subject: 'S3', body: 'B' } },
]
const start = () => newDay({ seed: 's', missions })
const play = (...actions) => actions.reduce(reduce, start())
const deploy = (missionId, healthy, extra) => ({ type: 'DEPLOY', missionId, healthy, ...extra })
const review = (over) => ({ type: 'REVIEW', missionId: 'm2', verdict: 'request-changes', score: { caught: true, falseMarks: 0, outcome: 'good' }, ...over })
const END = { type: 'END_DAY' }
const pool = (character, situation) => Object.values(lines[character][situation] ?? {}).flat()

describe('إصلاحات صحيحة كانت تُرفض', () => {
  test('بطاقة مرفوضة: إرجاع حالة declined بدل الرفض', async () => {
    const files = brokenBy('inc-await')
    files['orders.js'] = files['orders.js'].replace(
      '  chargeOnce(order, gateway, ledger)\n',
      "  try {\n    await chargeOnce(order, gateway, ledger)\n  } catch {\n    return { ...order, status: 'declined' }\n  }\n",
    )
    expect(files['orders.js']).toContain('declined')
    expect(await failures(files)).toEqual([])
  })

  test('تحصيل مزدوج: الحارس في placeOrder', async () => {
    const files = brokenBy('inc-double')
    files['orders.js'] = files['orders.js'].replace('  await chargeOnce', "  if (ledger.has(order.id)) return { ...order, status: 'paid' }\n  await chargeOnce")
    expect(await failures(files)).toEqual([])
  })

  test('تحصيل مزدوج: رمي خطأ عند التكرار', async () => {
    const files = brokenBy('inc-double')
    files['payment.js'] = files['payment.js'].replace('  const receipt', "  if (ledger.has(order.id)) throw new Error('already charged')\n  const receipt")
    expect(await failures(files)).toEqual([])
  })

  test('الكسران ما زالا يُكشفان', async () => {
    expect(await failures(brokenBy('inc-await'))).toContain('declined-not-paid')
    expect(await failures(brokenBy('inc-double'))).toContain('no-double-charge')
  })
})

describe('مراجعة أصابت وأكثرت', () => {
  const settle = (score) => {
    const w = play(deploy('m1', true), review({ score }), ...Array(4).fill({ type: 'ASK', missionId: 'm3' }), ...Array(6).fill({ type: 'RUN', missionId: 'm3' }))
    return messagesOf(w, missions).find((m) => m.id.startsWith(`${w.events.findIndex((e) => e.type === 'bounced')}-`))
  }
  test('لا تقول إن السطر الصحيح سليم', () => {
    const text = settle({ caught: true, falseMarks: 2, outcome: 'bad' }).text
    expect(pool('salma', 'bounced-noisy')).toContain(text)
    expect(pool('salma', 'bounced')).not.toContain(text)
  })
  test('من لم يصب يسمع الرسالة الأولى', () =>
    expect(pool('salma', 'bounced')).toContain(settle({ caught: false, falseMarks: 0, outcome: 'bad' }).text))
})

describe('نهاية يوم بعمل ناقص', () => {
  test('الملخص يذكر غير المنجز', () => expect(summaryOf(play(END)).unfinished).toEqual(['m1', 'm2', 'm3']))
  test('يوم كامل بلا ناقص', () => expect(summaryOf(play(deploy('m1', true), review(), deploy('m3', true))).unfinished).toEqual([]))
  test.each(['salma', 'yassine'])('%s لا يمدح من غادر مبكرًا', (who) => {
    const said = messagesOf(play(END), missions).slice(-2).find((m) => m.from === who).text
    expect(lines[who]['day-end'].afterUnfinished).toContain(said)
    expect(new Set(lines[who]['day-end'].afterUnfinished).size).toBeGreaterThanOrEqual(3)
  })
  test('يوم كامل يأخذ الكلام الطيب', () => {
    const w = play(deploy('m1', true), review(), deploy('m3', true))
    const said = messagesOf(w, missions).slice(-2)
    expect(lines.salma['day-end'].base).toContain(said[0].text)
  })
})

describe('أخبار اليوم', () => {
  test('رسائل النتائج معلّمة لتظهر في الملخص', () => {
    const w = play(deploy('m1', true), review(), deploy('m3', true))
    expect(messagesOf(w, missions).filter((m) => m.outcome).map((m) => [m.missionId, m.mood])).toEqual([
      ['m1', 'good'],
      ['m2', 'good'],
      ['m3', 'good'],
    ])
  })
  test('انفجار أطلقته نهاية اليوم معلّم أيضًا', () =>
    expect(messagesOf(play(deploy('m1', false), END), missions).filter((m) => m.outcome).map((m) => m.mood)).toEqual(['bad']))
})

describe('سبب الانفجار', () => {
  const boom = (world) => messagesOf(world, missions).find((m) => m.mood === 'bad')

  test('العَرَض باق', () => {
    const w = play(deploy('m1', false, { cause: 'symptom' }), END)
    expect(w.missions.m1.cause).toEqual({ type: 'symptom' })
    expect(pool('yassine', 'explosion')).toContain(boom(w).text)
  })

  test('حل جزئي: يقول ما بقي', () => {
    const progress = { checkId: 'discount-original-untouched', passed: 2 }
    const w = play(deploy('m1', false, { cause: 'symptom', progress }), END)
    expect(w.missions.m1.cause).toEqual({ type: 'symptom', progress })
    expect(pool('yassine', 'explosion')).toContain(boom(w).text)
    expect(boom(w).hint).toContain('2 من 4')
    expect(boom(w).hint).toContain('السلة الأصلية تبقى بسعر 20')
  })

  test('دون تقدم: يقول أول ما بقي، بلا عدّ', () => {
    const report = symptomReport({ checkId: 'declined-not-paid', passed: 0 })
    expect(report).toContain('بطاقة مرفوضة')
    expect(report).not.toContain('من 1')
  })

  test('سبب قديم بلا تقدم لا يكسر شيئًا', () => expect(symptomReport(undefined)).toBe(null))

  test('كسر شيئًا آخر: يقول ما هو', () => {
    const w = play(deploy('m1', false, { cause: 'regression', check: 'إضافة الصنف نفسه' }), END)
    expect(w.missions.m1.cause).toEqual({ type: 'regression', check: 'إضافة الصنف نفسه' })
    expect(pool('yassine', 'regression')).toContain(boom(w).text)
    expect(boom(w).hint).toContain('إضافة الصنف نفسه')
  })

  test('PR معتمد خطأً له كلامه', () => {
    const w = play(deploy('m1', true), review({ verdict: 'approve', score: { caught: false, falseMarks: 0, outcome: 'bad' } }), END)
    expect(w.missions.m2.cause).toEqual({ type: 'approved' })
    expect(pool('yassine', 'pr-explosion')).toContain(boom(w).text)
  })

  test('السبب لا يظهر قبل الانفجار', () => {
    const good = play(deploy('m1', true))
    const bad = play(deploy('m1', false, { cause: 'regression', check: 'x' }))
    expect(bad.missions).toEqual(good.missions)
  })

  test('نصوص الملاحظة في الواجهة', () => {
    expect(copy.causeNote.symptom()).toBeTruthy()
    expect(copy.causeNote.regression('س')).toContain('س')
    expect(copy.causeNote.approved()).toBeTruthy()
    expect(copy.causeNote.approved()).not.toContain('نشرته')
  })
})

describe('طباعة القيم', () => {
  const log = async (expression) => (await runInNode({ files: {}, snippet: `console.log(${expression})` })).logs[0]
  test.each([
    ['NaN', 'NaN'],
    ['Infinity', 'Infinity'],
    ['-0', '-0'],
    ['null', 'null'],
    ['undefined', 'undefined'],
    ["'نص'", 'نص'],
    ['[1, undefined, NaN]', '[1, undefined, NaN]'],
    ['{ a: undefined, b: "x" }', "{ a: undefined, b: 'x' }"],
    ['{}', '{}'],
    ['[]', '[]'],
    ["new Set(['o1'])", "Set(1) {'o1'}"],
    ["new Map([['a', 1]])", "Map(1) {'a' => 1}"],
    ['Promise.resolve(1)', 'Promise {}'],
    ["new Error('x')", 'Error: x'],
    ["{ e: new TypeError('x') }", '{ e: TypeError: x }'],
    ['function foo() {}', '[Function: foo]'],
    ['10n', '10n'],
    ["Symbol('s')", 'Symbol(s)'],
    ['(() => { const a = {}; a.me = a; return a })()', '{ me: [Circular] }'],
    ['{ get x() { throw new Error("no") } }', '{ x: [Error] }'],
    ["Object.create(null)", '{}'],
  ])('%s', async (expression, expected) => expect(await log(expression)).toBe(expected))

  test('رسالة assert مع NaN', async () => {
    const r = await runInNode({ files: {}, checks: [{ id: 'c', name: 'c', source: 'assert.equal(NaN, 5)' }] })
    expect(r.checks[0].message).toContain('NaN')
  })
  test('مصفوفة ضخمة تُختصر', async () => expect((await log('Array(100000).fill(1)')).length).toBeLessThan(1000))
})

test('خطأ مرمي من مؤقت يظهر في السجل ولا يُسقط التشغيل', async () => {
  const r = await runInNode({ files: {}, snippet: "setTimeout(() => { throw new Error('boom') }); await new Promise(r => setTimeout(r, 20)); console.log('حي')" })
  expect(r.status).toBe('done')
  expect(r.logs.join('|')).toContain('boom')
  expect(r.logs.join('|')).toContain('حي')
})

test('lineFor لا ينهار بلا أحداث', () =>
  expect(lineFor({ characterId: 'salma', situation: 'day-end', world: { events: [] }, rng: createRng('x') })).toBeTruthy())
