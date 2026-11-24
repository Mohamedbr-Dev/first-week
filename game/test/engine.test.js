import { describe, expect, test } from 'vitest'
import { hiddenChecks, visibleChecks } from '../src/content/checks.js'
import { patterns, sites } from '../src/content/patterns.js'
import { projectFiles } from '../src/content/project/index.js'
import { checkSite } from '../src/engine/gate.js'
import { generateDay } from '../src/engine/generate.js'
import { applySite } from '../src/engine/mutate.js'
import { createRng } from '../src/engine/rng.js'
import { runInNode } from '../src/runner/nodeRun.js'

const stories = Object.fromEntries(
  sites.map((s) => [s.id, { from: 'yassine', subject: s.id, body: 'x', startSnippet: '1' }]),
)
const day = (seed, level = null) => generateDay({ seed, level, sites, patterns, stories, files: projectFiles })
const ctx = { files: projectFiles, visible: visibleChecks, hidden: hiddenChecks, run: runInNode }

describe('rng', () => {
  test('البذرة نفسها تعطي التسلسل نفسه', () => {
    const take = (seed) => {
      const r = createRng(seed)
      return [r.next(), r.next(), r.pick([1, 2, 3])]
    }
    expect(take('a')).toEqual(take('a'))
    expect(take('a')).not.toEqual(take('b'))
  })

  test('القيم بين 0 و1', () => {
    const r = createRng('range')
    for (let i = 0; i < 500; i++) {
      const n = r.next()
      expect(n >= 0 && n < 1).toBe(true)
    }
  })
})

describe('applySite', () => {
  test('يكسر الملف ويحدد السطر', () => {
    const { files, faultyLines } = applySite(
      { 'a.js': 'one\ntwo\nthree' },
      { file: 'a.js', find: 'two', replace: 'TWO' },
    )
    expect(files['a.js']).toBe('one\nTWO\nthree')
    expect(faultyLines).toEqual([{ file: 'a.js', line: 2 }])
  })

  test('استبدال متعدد الأسطر', () =>
    expect(
      applySite({ 'a.js': 'x\ny' }, { file: 'a.js', find: 'y', replace: 'p\nq' }).faultyLines.map((l) => l.line),
    ).toEqual([2, 3]))

  test('لا يغيّر المدخل', () => {
    const files = { 'a.js': 'two' }
    applySite(files, { file: 'a.js', find: 'two', replace: 'x' })
    expect(files).toEqual({ 'a.js': 'two' })
  })

  test('علامة $ في البديل حرفية', () =>
    expect(applySite({ 'a.js': 'two' }, { file: 'a.js', find: 'two', replace: '$&$1' }).files['a.js']).toBe('$&$1'))

  test('find مكرر يُرفض', () =>
    expect(() => applySite({ 'a.js': 'x x' }, { file: 'a.js', find: 'x', replace: 'y' })).toThrow())

  test('find مفقود يُرفض', () =>
    expect(() => applySite({ 'a.js': 'x' }, { file: 'a.js', find: 'z', replace: 'y' })).toThrow())
})

describe('generateDay', () => {
  test('البذرة نفسها تعطي اليوم نفسه', () => expect(day('s1')).toEqual(day('s1')))

  test('ثلاث مهام بالترتيب', () =>
    expect(day('s').map((m) => [m.id, m.kind])).toEqual([
      ['m1', 'bug'],
      ['m2', 'pr'],
      ['m3', 'incident'],
    ]))

  test('البذور المختلفة تصل إلى خطأي العميل معًا', () =>
    expect(new Set([...Array(20).keys()].map((i) => day('s' + i)[0].siteId))).toEqual(
      new Set(['bug-discount', 'bug-additem']),
    ))

  test('solo يرفع صعوبة ما بعد الأولى', () =>
    expect(day('s', 'solo').map((m) => m.difficulty)).toEqual([1, 2, 2]))

  test('support يبقيها 1', () => expect(day('s', 'support').map((m) => m.difficulty)).toEqual([1, 1, 1]))

  test('المستوى لا يغيّر المهمة الأولى', () => {
    for (const seed of ['a', 'b', 'c', 'd']) expect(day(seed, 'solo')[0]).toEqual(day(seed)[0])
  })

  test('المهمة تحمل القصة والتلميحات والدرس والكود المكسور', () => {
    for (const m of day('s')) {
      const site = sites.find((s) => s.id === m.siteId)
      expect(m.story).toEqual(stories[m.siteId])
      expect(m.hints).toHaveLength(3)
      expect(m.lesson).toBeTruthy()
      expect(m.files).toEqual(applySite(projectFiles, site).files)
      expect(m.faultyLines.length).toBeGreaterThan(0)
    }
  })

  test('مراجعة PR تحمل الملف ونسخته الأقدم', () => {
    const pr = day('s')[1]
    expect(pr.prFile).toBe('shipping.js')
    expect(pr.prBefore).toContain('function shippingFee')
  })

  test('لا موقع مناسب خطأ واضح', () =>
    expect(() => generateDay({ seed: 's', level: null, sites: [], patterns, stories, files: projectFiles })).toThrow(
      /bug/,
    ))
})

describe('بوابة الجودة', () => {
  test.each(sites)('$id يجتاز البوابة', async (site) =>
    expect(await checkSite(site, ctx)).toEqual({ ok: true, reasons: [] }),
  )

  const base = {
    id: 'bad',
    kind: 'bug',
    difficulty: 1,
    patternId: 'x',
    expectVisible: 'pass',
    symptomCheckId: 'free-from-zero',
    file: 'shipping.js',
  }
  const badSites = [
    {
      why: 'كسرًا لا أثر له',
      reason: 'no-effect',
      site: { ...base, find: 'STANDARD_FEE = 7', replace: 'STANDARD_FEE = 7.0' },
    },
    {
      why: 'كسرًا يعلّق',
      reason: 'timeout',
      site: {
        ...base,
        file: 'retry.js',
        find: 'throw lastError',
        replace: 'while (true) {}',
        symptomCheckId: 'retry-gives-up',
      },
    },
    {
      why: 'عرَضًا لا يظهر',
      reason: 'no-symptom',
      site: { ...base, find: '??', replace: '||', symptomCheckId: 'qty-zero-removes' },
    },
    {
      why: 'كسرًا تكشفه الفحوص الظاهرة',
      reason: 'visible',
      site: { ...base, find: 'subtotal >= freeFrom', replace: 'subtotal > freeFrom' },
    },
    { why: 'كسرًا بخطأ نحوي', reason: 'syntax-error', site: { ...base, find: '??', replace: '?? ??' } },
    { why: 'find غير صالح', reason: 'find', site: { ...base, find: 'nope', replace: 'x' } },
  ]

  test.each(badSites)('ترفض $why', async ({ site, reason }) => {
    const result = await checkSite(site, ctx)
    expect(result.ok).toBe(false)
    expect(result.reasons.join()).toContain(reason)
  })

  test('ترفض حين يكون الأصل معطوبًا', async () => {
    const files = { ...projectFiles, 'money.js': 'module.exports = { round2: () => 0 }' }
    const result = await checkSite(sites[0], { ...ctx, files })
    expect(result.reasons.join()).toContain('base')
  })
})
