import { describe, expect, test } from 'vitest'
import { patterns, sites } from '../src/content/patterns.js'
import { projectFiles } from '../src/content/project/index.js'
import { stories } from '../src/content/stories.js'
import { lines } from '../src/content/characters.js'
import { generateDay } from '../src/engine/generate.js'
import { messagesOf, questionOutcome } from '../src/ui/messages.js'
import { newDay, reduce, weekAfter } from '../src/world/reducer.js'
import * as rules from '../src/world/rules.js'
import { importSave } from '../src/world/save.js'

const missions = [
  { id: 'm1', siteId: 'a', kind: 'bug', files: {}, hints: [], lesson: 'L', story: { from: 'yassine', subject: 'S1', body: 'B' } },
  { id: 'm2', siteId: 'b', kind: 'pr', files: {}, hints: [], lesson: 'L', story: { from: 'salma', subject: 'S2', body: 'B' } },
  { id: 'm3', siteId: 'c', kind: 'incident', files: {}, hints: [], lesson: 'L', story: { from: 'yassine', subject: 'S3', body: 'B' } },
]
const day = (over) => newDay({ seed: 's', missions, ...over })
const END = { type: 'END_DAY' }
const generate = (over) => generateDay({ seed: 'demo', sites, patterns, stories, files: projectFiles, ...over })

describe('يوم جديد في أسبوع', () => {
  test('الإثنين: الإصدار 2 وبداية الأسبوع', () => {
    const w = day()
    expect(w.version).toBe(2)
    expect(w.week).toEqual({
      day: 1,
      used: [],
      past: [],
      start: { trust: rules.START_TRUST, satisfaction: rules.START_SATISFACTION },
    })
    expect(w.missions.m1.siteId).toBe('a')
  })

  test('يبدأ اليوم بثقة ورضا الأسبوع، وبالمستوى', () => {
    const week = { day: 3, used: [], past: [], start: { trust: 41, satisfaction: 77 } }
    const w = day({ week, level: 'solo' })
    expect([w.trust, w.satisfaction, w.level]).toEqual([41, 77, 'solo'])
  })
})

describe('weekAfter', () => {
  const ended = reduce(day(), END)

  test('اليوم التالي، والمواضع المستعملة', () => {
    const next = weekAfter(ended)
    expect(next.day).toBe(2)
    expect(next.used).toEqual(['a', 'b', 'c'])
  })

  test('ملخص اليوم بالمواضع', () => {
    const [past] = weekAfter(ended).past
    expect(past).toEqual({ broken: [], saved: [], unfinished: ['a', 'b', 'c'], lessonSite: null })
  })

  test('تعافٍ صباحي نصف المسافة إلى البداية، ولا يتجاوزها', () => {
    const low = { ...ended, trust: 40, satisfaction: 90 }
    expect(weekAfter(low).start).toEqual({ trust: 50, satisfaction: 90 })
  })

  test('حفظ قديم بلا siteId لا يضيف فراغًا', () => {
    const old = { ...ended, missions: { ...ended.missions, m1: { ...ended.missions.m1, siteId: undefined } } }
    expect(weekAfter(old).used).toEqual(['b', 'c'])
  })
})

describe('مولّد الأيام', () => {
  test('الإثنين كما في المرحلة 1', () => {
    expect(generate({ day: 1 }).map((m) => m.siteId)).toEqual(generate({}).map((m) => m.siteId))
  })

  test('الصعوبة حسب اليوم والمستوى', () => {
    for (const level of ['solo', 'support']) {
      for (let d = 1; d <= rules.DAYS; d++) {
        const wanted = rules.DIFFICULTY[level][d - 1]
        const got = generate({ day: d, level })
        // Where content is missing, the nearest difficulty stands in.
        got.forEach((m) => expect(Math.abs(m.difficulty - wanted[rules.SLOT[m.kind]]), `${level} day ${d}`).toBeLessThanOrEqual(1))
      }
    }
  })

  test('يفضّل ما لم يُستعمل', () => {
    const first = generate({ day: 2, level: 'support' })
    const used = first.map((m) => m.siteId)
    const second = generate({ day: 2, level: 'support', used })
    const bug = sites.filter((s) => s.kind === 'bug' && !used.includes(s.id))
    if (bug.length) expect(used).not.toContain(second[0].siteId)
  })

  test('اليوم نفسه بالبذرة نفسها يعطي المهام نفسها', () =>
    expect(generate({ day: 4, level: 'solo' })).toEqual(generate({ day: 4, level: 'solo' })))
})

describe('حفظ الإصدار 1', () => {
  test('يصبح الإثنين من أسبوع جديد', () => {
    const v1 = { ...day(), version: 1 }
    delete v1.week
    const migrated = importSave(JSON.stringify(v1))
    expect(migrated.version).toBe(2)
    expect(migrated.week.day).toBe(1)
    expect(migrated.missions).toEqual(v1.missions)
  })

  test('أسبوع تالف: الحفظ مرفوض', () => {
    const bad = { ...day(), week: { day: 9, used: [], past: [], start: {} } }
    expect(() => importSave(JSON.stringify(bad))).toThrow()
  })
})

describe('كلام يعرف اليوم', () => {
  const pool = (character, situation, variant) => lines[character][situation][variant]
  const say = (world, from) => messagesOf(world, missions).find((m) => m.from === from)
  const on = (d) => day({ week: { day: d, used: [], past: [], start: { trust: 60, satisfaction: 70 } } })

  test('الإثنين: ترحيب اليوم الأول', () => expect(pool('salma', 'greet', 'base')).toContain(say(on(1), 'salma').text))
  test('الثلاثاء: ترحيب يوم عادي', () => expect(pool('salma', 'greet', 'laterDay')).toContain(say(on(2), 'salma').text))
  test('الجمعة: ترحيب الجمعة', () => expect(pool('salma', 'greet', 'friday')).toContain(say(on(5), 'salma').text))
  test('نهاية الجمعة: وداع الأسبوع', () => {
    const farewell = messagesOf(reduce(on(5), END), missions).slice(-2)
    expect(pool('salma', 'day-end', 'friday')).toContain(farewell[0].text)
    expect(pool('yassine', 'day-end', 'friday')).toContain(farewell[1].text)
  })
})

describe('أسبوع بلا تكرار', () => {
  test.each([null, 'support', 'solo'])('المستوى %s: 18 مهمة مختلفة في كل بذرة', (level) => {
    for (let i = 0; i < 40; i++) {
      const used = []
      for (let d = 1; d <= rules.DAYS; d++) used.push(...generate({ seed: `w${i}`, day: d, level, used }).map((m) => m.siteId))
      expect(used, `w${i}`).toHaveLength(18)
      expect(new Set(used).size, `w${i}`).toBe(18)
    }
  })

  test('الأنماط الجديدة لا تظهر يوم الإثنين', () => {
    for (let i = 0; i < 40; i++)
      for (const m of generate({ seed: `w${i}`, level: 'solo' })) expect(sites.find((s) => s.id === m.siteId).earliestDay).toBeUndefined()
  })
})

describe('مهمة رابعة من الأربعاء', () => {
  const kindsOn = (d, over) => generate({ day: d, ...over }).map((m) => m.kind)

  test('الإثنين والثلاثاء ثلاث مهام كما كانت', () => {
    expect(kindsOn(1)).toEqual(['bug', 'pr', 'incident'])
    expect(kindsOn(2)).toEqual(['bug', 'pr', 'incident'])
  })
  test('الأربعاء ميزة، والخميس طلب غامض، قبل الـ Incident', () => {
    expect(kindsOn(3)).toEqual(['bug', 'pr', 'feature', 'incident'])
    expect(kindsOn(4)).toEqual(['bug', 'pr', 'vague', 'incident'])
    expect(generate({ day: 3 }).map((m) => m.id)).toEqual(['m1', 'm2', 'm3', 'm4'])
  })
  test('الجمعة: النوع الثالث من البذرة وحدها، والنوعان يظهران', () => {
    const seen = new Set()
    for (let i = 0; i < 40; i++) {
      const [solo, support] = ['solo', 'support'].map((level) => kindsOn(5, { seed: `f${i}`, level })[2])
      expect(solo).toBe(support)
      seen.add(solo)
    }
    expect([...seen].sort()).toEqual(['feature', 'vague'])
  })
  test('يوم محفوظ بثلاث مهام يبقى بثلاث', () =>
    expect(kindsOn(3, { kinds: ['bug', 'pr', 'incident'] })).toEqual(['bug', 'pr', 'incident']))
})

describe('ترتيب فتح المهام في يوم من أربع', () => {
  const four = ['bug', 'pr', 'feature', 'incident'].map((kind, i) => ({ id: `m${i + 1}`, siteId: `s${i}`, kind, files: {} }))
  const start = newDay({ seed: 's', missions: four })
  const status = (w) => Object.values(w.missions).map((m) => m.status)

  test('النشر يفتح التالي، والمراجعة تفتح الميزة', () => {
    let w = reduce(start, { type: 'DEPLOY', missionId: 'm1', healthy: true })
    w = reduce(w, { type: 'REVIEW', missionId: 'm2', verdict: 'approve', score: { outcome: 'good', caught: 0, falseMarks: 0 } })
    expect(w.missions.m3.status).toBe('open')
    expect(w.missions.m4.status).toBe('locked')
    w = reduce(w, { type: 'DEPLOY', missionId: 'm3', healthy: true })
    expect(w.missions.m4.status).toBe('open')
  })
  test('إعادة نشر الـ Bug لا تفتح ما بعد الـ PR', () => {
    const deployed = reduce(start, { type: 'DEPLOY', missionId: 'm1', healthy: false })
    // As after an explosion: the bug is open again while the PR is open.
    const reopened = { ...deployed, missions: { ...deployed.missions, m1: { ...deployed.missions.m1, status: 'open' } } }
    const again = reduce(reopened, { type: 'DEPLOY', missionId: 'm1', healthy: true })
    expect(status(again)).toEqual(['deployed', 'open', 'locked', 'locked'])
  })
  test('نهاية يوم من أربع: الأربع في المواضع المستعملة', () =>
    expect(weekAfter(reduce(start, END)).used).toEqual(['s0', 's1', 's2', 's3']))
  test('حفظ يوم من أربع يُقرأ', () => {
    const w = { ...start, week: { ...start.week, day: 3 } }
    expect(Object.values(importSave(JSON.stringify(w)).missions).map((m) => m.kind)).toEqual(['bug', 'pr', 'feature', 'incident'])
  })
})

describe('أسئلة الطلب الغامض', () => {
  const questions = [
    { text: 'Q0', answer: 'A0' },
    { text: 'Q1', answer: 'A1', key: true },
    { text: 'Q2', answer: 'A2' },
  ]
  const vague = [
    { id: 'm1', siteId: 'v', kind: 'vague', files: {}, hints: [], lesson: 'L', story: { from: 'salma', subject: 'S', body: 'B', questions } },
    ...missions.slice(1),
  ]
  const start = newDay({ seed: 's', missions: vague })
  const ask = (w, question, missionId = 'm1') => reduce(w, { type: 'REQUEST', missionId, question })

  test('السؤال يُسجَّل ويكلّف 10 دقائق', () => {
    const w = ask(start, 1)
    expect(w.missions.m1.requested).toEqual([1])
    expect(w.minutes - start.minutes).toBe(rules.COST.REQUEST)
    expect(w.events.at(-1)).toMatchObject({ type: 'requested', missionId: 'm1', question: 1 })
  })
  test.each([[3], [-1], [1.5], ['1']])('سؤال غير موجود %s لا يغيّر شيئًا', (q) => expect(ask(start, q)).toBe(start))
  test('السؤال نفسه مرتين لا يكلّف مرتين', () => {
    const once = ask(start, 0)
    expect(ask(once, 0)).toBe(once)
  })
  test('مهمة ليست طلبًا غامضًا لا تُسأل', () => {
    const plain = newDay({ seed: 's', missions })
    expect(ask(plain, 0)).toBe(plain)
  })
  test('الجواب رسالة من صاحب الطلب', () => {
    const answer = messagesOf(ask(start, 2), vague).at(-1)
    expect(answer).toMatchObject({ from: 'salma', question: 'Q2', text: 'A2', missionId: 'm1' })
  })
  test('الملخص يعرف إن سُئل السؤال الصحيح', () => {
    expect(questionOutcome(undefined, questions)).toBeNull()
    expect(questionOutcome([0, 2], questions)).toBe(false)
    expect(questionOutcome([0, 1], questions)).toBe(true)
  })
})
