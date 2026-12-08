import { describe, expect, test } from 'vitest'
import { patterns, sites } from '../src/content/patterns.js'
import { projectFiles } from '../src/content/project/index.js'
import { stories } from '../src/content/stories.js'
import { generateDay } from '../src/engine/generate.js'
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
        const got = generate({ day: d, level }).map((m) => m.difficulty)
        // Where content is missing, the nearest difficulty stands in.
        got.forEach((difficulty, i) => expect(Math.abs(difficulty - wanted[i]), `${level} day ${d}`).toBeLessThanOrEqual(1))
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
