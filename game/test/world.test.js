import { describe, expect, test } from 'vitest'
import { levelAfterFirst, newDay, reduce, summaryOf } from '../src/world/reducer.js'

const missions = [
  { id: 'm1', kind: 'bug', files: { 'a.js': '1' } },
  { id: 'm2', kind: 'pr', files: { 'b.js': '2' } },
  { id: 'm3', kind: 'incident', files: { 'c.js': '3' } },
]
const start = () => newDay({ seed: 's', missions })
const play = (world, ...actions) => actions.reduce(reduce, world)
const deploy = (missionId, healthy) => ({ type: 'DEPLOY', missionId, healthy })
const run = (missionId) => ({ type: 'RUN', missionId, passed: true })
const ask = (missionId) => ({ type: 'ASK', missionId })
const goodReview = { type: 'REVIEW', missionId: 'm2', verdict: 'request-changes', score: { caught: true, falseMarks: 0, outcome: 'good' } }
const review = (over) => ({ ...goodReview, ...over })
const badScore = { caught: false, falseMarks: 0, outcome: 'bad' }
const times = (n, action) => Array(n).fill(action)
const types = (world) => world.events.map((e) => e.type)
const status = (world, id) => world.missions[id].status

describe('البداية', () => {
  test('القيم الأولى', () => {
    const w = start()
    expect(w).toMatchObject({ version: 2, seed: 's', minutes: 540, trust: 60, satisfaction: 70, level: null, phase: 'work', pending: [] })
    expect(Object.values(w.missions).map((m) => m.status)).toEqual(['open', 'locked', 'locked'])
    expect(w.missions.m1).toMatchObject({ kind: 'bug', files: { 'a.js': '1' }, hintsUsed: 0, deploys: 0, exploded: false })
    expect(types(w)).toEqual(['day-start', 'ticket-opened'])
  })
})

describe('كلفة الوقت', () => {
  test.each([
    ['RUN', run('m1'), 5],
    ['ASK', ask('m1'), 15],
    ['DEPLOY', deploy('m1', true), 10],
  ])('%s', (_, action, cost) => expect(reduce(start(), action).minutes).toBe(540 + cost))

  test('REVIEW تكلف 10', () => {
    const w = reduce(start(), deploy('m1', true))
    expect(reduce(w, goodReview).minutes).toBe(w.minutes + 10)
  })

  test('ROLLBACK يكلف 5', () => {
    // m1 has exploded and is open again, so the rollback does not fast-forward the day.
    const w = play(start(), deploy('m1', false), goodReview, ...times(4, ask('m3')), run('m3'))
    expect(status(w, 'm1')).toBe('open')
    expect(reduce(w, { type: 'ROLLBACK', missionId: 'm3' }).minutes).toBe(w.minutes + 5)
  })

  test('EDIT مجاني ويحفظ الكود', () => {
    const w = reduce(start(), { type: 'EDIT', missionId: 'm1', file: 'a.js', source: 'new' })
    expect(w.minutes).toBe(540)
    expect(w.missions.m1.files['a.js']).toBe('new')
  })
})

describe('العواقب المؤجلة', () => {
  test('النشر الجيد لا يظهر قبل 60 دقيقة', () => {
    let w = reduce(start(), deploy('m1', true))
    expect([w.trust, w.satisfaction, status(w, 'm1')]).toEqual([60, 70, 'deployed'])
    w = play(w, ...times(11, run('m1'))) // closed mission: no-ops
    expect(w.minutes).toBe(550)
    w = play(w, ...times(3, ask('m2')))
    expect([w.minutes, w.trust]).toEqual([595, 60])
    w = reduce(w, review({}))
    expect([w.minutes, w.trust]).toEqual([605, 60])
    w = reduce(w, run('m3'))
    expect(w.minutes).toBe(610)
    expect([w.trust, w.satisfaction, status(w, 'm1')]).toEqual([68, 78, 'solved'])
    expect(types(w)).toContain('good')
  })

  test('النشر السيئ صامت ثم ينفجر ويعيد فتح المهمة', () => {
    const good = reduce(start(), deploy('m1', true))
    let w = reduce(start(), deploy('m1', false))
    // What the player can see right after deploying is identical either way.
    expect([w.trust, w.satisfaction, w.minutes, types(w), w.missions]).toEqual([good.trust, good.satisfaction, good.minutes, types(good), good.missions])
    w = play(w, ...times(3, ask('m2')), review({}), run('m3'))
    expect(w.minutes).toBe(610)
    expect([w.trust, w.satisfaction]).toEqual([52, 58])
    expect(w.missions.m1).toMatchObject({ status: 'open', exploded: true, deploys: 1 })
    expect(types(w)).toContain('explosion')
  })

  test('حادثة جيدة +10/+10', () => {
    const before = play(start(), deploy('m1', true), goodReview)
    const w = reduce(before, deploy('m3', true))
    expect(w.phase).toBe('summary') // nothing left open: time jumps to the outcomes
    expect([w.trust, w.satisfaction]).toEqual([60 + 8 + 8 + 10, 70 + 8 + 8 + 10])
  })

  test('حادثة سيئة: رضا -16', () => {
    const w = play(start(), deploy('m1', true), goodReview, deploy('m3', false))
    expect(status(w, 'm3')).toBe('open')
    expect([w.trust, w.satisfaction]).toEqual([60 + 8 + 8 - 8, 70 + 8 + 8 - 16])
  })

  test('حين لا يبقى شيء مفتوح يقفز الوقت إلى النتيجة', () => {
    const w = play(start(), deploy('m1', true), goodReview, deploy('m3', false))
    expect(w.minutes).toBe(540 + 10 + 10 + 10 + 60)
  })
})

describe('المراجعة', () => {
  const opened = () => reduce(start(), deploy('m1', true))
  const settle = (w) => play(w, run('m3'), ...times(3, ask('m3')), ...times(4, run('m3')))

  test('علامة خاطئة: ثقة -2', () => {
    const clean = settle(reduce(opened(), goodReview))
    const noisy = settle(reduce(opened(), review({ score: { caught: true, falseMarks: 1, outcome: 'good' } })))
    expect(status(clean, 'm2')).toBe('solved')
    expect(noisy.trust).toBe(clean.trust - 2)
    expect(types(noisy)).toContain('false-marks')
  })

  test('اعتماد PR معيب ينفجر', () => {
    const w = settle(reduce(opened(), review({ verdict: 'approve', score: badScore })))
    expect(w.missions.m2).toMatchObject({ status: 'open', exploded: true })
    expect(w.trust).toBe(60 + 8 - 8)
  })

  test('رفض بلا سبب صحيح: يعود الزميل، ولا يتضرر العملاء', () => {
    const w = settle(reduce(opened(), review({ score: badScore })))
    expect(w.missions.m2).toMatchObject({ status: 'open', exploded: false })
    expect(types(w)).toContain('bounced')
    expect(w.trust).toBe(60 + 8 - 8)
  })

  test('رفض بلا سبب لا ينقص الرضا', () => {
    const good = settle(reduce(opened(), goodReview))
    const bounced = settle(reduce(opened(), review({ score: badScore })))
    expect(bounced.satisfaction).toBe(good.satisfaction - 8)
  })
})

describe('الحادثة', () => {
  const inIncident = () => play(start(), deploy('m1', true), goodReview)

  test('المفتوحة تنقص الرضا 2 كل 30 دقيقة', () => {
    const w = inIncident()
    expect(reduce(reduce(w, ask('m3')), run('m3')).satisfaction).toBe(70)
    expect(play(w, ask('m3'), ask('m3')).satisfaction).toBe(68)
  })

  test('التراجع: +4 ثقة، -4 رضا، وتُغلق', () => {
    const w = reduce(inIncident(), { type: 'ROLLBACK', missionId: 'm3' })
    expect(status(w, 'm3')).toBe('rolled-back')
    expect([w.trust, w.satisfaction]).toEqual([60 + 8 + 8 + 4, 70 + 8 + 8 - 4])
  })

  test('التراجع للحادثة فقط', () => {
    const w = start()
    expect(reduce(w, { type: 'ROLLBACK', missionId: 'm1' })).toBe(w)
  })
})

describe('فتح المهام', () => {
  test('PR بعد أول نشر، والحادثة بعد المراجعة', () => {
    let w = reduce(start(), deploy('m1', false))
    expect([status(w, 'm2'), status(w, 'm3')]).toEqual(['open', 'locked'])
    w = reduce(w, goodReview)
    expect(status(w, 'm3')).toBe('open')
  })
})

describe('المستوى', () => {
  const harder = [{ ...missions[0], files: { x: 'x' } }, { ...missions[1], files: { y: 'y' } }, { ...missions[2], files: { z: 'z' } }]

  test('levelAfterFirst', () => {
    expect(levelAfterFirst({ healthy: true, hintsUsed: 0 })).toBe('solo')
    expect(levelAfterFirst({ healthy: true, hintsUsed: 1 })).toBe('support')
    expect(levelAfterFirst({ healthy: false, hintsUsed: 0 })).toBe('support')
  })

  test('SET_LEVEL يبدل المقفلة فقط ومرة واحدة', () => {
    const w = reduce(start(), { type: 'SET_LEVEL', level: 'solo', missions: harder })
    expect(w.level).toBe('solo')
    expect(w.missions.m1.files).toEqual({ 'a.js': '1' })
    expect(w.missions.m2.files).toEqual({ y: 'y' })
    expect(reduce(w, { type: 'SET_LEVEL', level: 'support', missions })).toBe(w)
  })
})

describe('نهاية اليوم', () => {
  test('END_DAY يطلق المنتظر أولًا ثم يخصم غير المنجز', () => {
    const w = play(start(), deploy('m1', true), { type: 'END_DAY' })
    expect(w.phase).toBe('summary')
    expect(status(w, 'm1')).toBe('solved')
    expect([status(w, 'm2'), status(w, 'm3')]).toEqual(['unfinished', 'unfinished'])
    expect(w.trust).toBe(60 + 8 - 5 - 5)
  })

  test('المنتظر السيئ عند END_DAY ينفجر ويبقى غير منجز', () => {
    const w = play(start(), deploy('m1', false), { type: 'END_DAY' })
    expect(w.missions.m1).toMatchObject({ status: 'unfinished', exploded: true })
  })

  test('17:00 تنهي اليوم', () => {
    const w = play(start(), ...times(96, run('m1')))
    expect([w.minutes, w.phase]).toEqual([1020, 'summary'])
    expect(w.pending).toEqual([])
  })

  test('نشر قبل 17:00 بقليل لا تضيع نتيجته', () => {
    const w = play(start(), ...times(94, run('m1')), deploy('m1', true))
    expect(w.phase).toBe('summary')
    expect(status(w, 'm1')).toBe('solved')
  })

  test('الشريطان بين 0 و100', () => {
    let w = { ...start(), trust: 3, satisfaction: 2 }
    w = play(w, deploy('m1', false), { type: 'END_DAY' })
    expect([w.trust, w.satisfaction]).toEqual([0, 0])
    w = play({ ...start(), trust: 99, satisfaction: 99 }, deploy('m1', true), goodReview, deploy('m3', true))
    expect([w.trust, w.satisfaction]).toEqual([100, 100])
  })
})

describe('أفعال بلا أثر تعيد الحالة نفسها', () => {
  const locked = start()
  const closed = reduce(start(), deploy('m1', true))
  const ended = reduce(start(), { type: 'END_DAY' })
  const asked = play(start(), ...times(3, ask('m1')))
  test.each([
    ['مهمة مقفلة', locked, run('m2')],
    ['مهمة منشورة', closed, deploy('m1', true)],
    ['تعديل مهمة منشورة', closed, { type: 'EDIT', missionId: 'm1', file: 'a.js', source: 'x' }],
    ['بعد نهاية اليوم', ended, run('m1')],
    ['سؤال رابع', asked, ask('m1')],
    ['مهمة غير موجودة', locked, run('zz')],
    ['نشر PR', closed, deploy('m2', true)],
    ['تشغيل PR', closed, run('m2')],
    ['مراجعة خطأ', locked, review({ missionId: 'm1' })],
    ['فعل مجهول', locked, { type: 'NOPE' }],
  ])('%s', (_, world, action) => expect(reduce(world, action)).toBe(world))

  test('لا يغيّر المدخل', () => {
    const w = start()
    const copy = structuredClone(w)
    play(w, ask('m1'), deploy('m1', false), goodReview, { type: 'END_DAY' })
    expect(w).toEqual(copy)
  })
})

describe('الملخص', () => {
  test('المنفجر أولًا في الدرس', () => {
    const w = play(start(), deploy('m1', false), goodReview, { type: 'END_DAY' })
    expect(summaryOf(w)).toEqual({ broken: ['m1'], saved: ['m2'], unfinished: ['m1', 'm3'], lessonFrom: 'm1' })
  })
  test('بلا انفجار: أول محلولة', () => {
    const w = play(start(), deploy('m1', true), goodReview, deploy('m3', true))
    expect(summaryOf(w)).toEqual({ broken: [], saved: ['m1', 'm2', 'm3'], unfinished: [], lessonFrom: 'm1' })
  })
  test('لا شيء', () => expect(summaryOf(reduce(start(), { type: 'END_DAY' })).lessonFrom).toBe(null))
})
