import { describe, expect, test } from 'vitest'
import { lines } from '../src/content/characters.js'
import { copy } from '../src/content/copy.js'
import { messagesOf } from '../src/ui/messages.js'
import { newDay, reduce } from '../src/world/reducer.js'

const missions = [
  { id: 'm1', kind: 'bug', files: {}, hints: ['h1', 'h2', 'h3'], story: { from: 'yassine', subject: 'S1', body: 'B1' } },
  { id: 'm2', kind: 'pr', files: {}, hints: ['h1', 'h2', 'h3'], story: { from: 'salma', subject: 'S2', body: 'B2' } },
  { id: 'm3', kind: 'incident', files: {}, hints: ['h1', 'h2', 'h3'], story: { from: 'yassine', subject: 'S3', body: 'B3' } },
]
const start = () => newDay({ seed: 's', missions })
const play = (...actions) => actions.reduce(reduce, start())
const of = (world) => messagesOf(world, missions)
const any = (character, situation) => Object.values(lines[character][situation]).flat()

test('بداية اليوم: ترحيب ثم تذكرة', () => {
  const [greet, ticket] = of(start())
  expect(greet).toMatchObject({ from: 'salma', at: 540 })
  expect(any('salma', 'greet')).toContain(greet.text)
  expect(ticket).toMatchObject({ from: 'yassine', subject: 'S1', body: 'B1', missionId: 'm1' })
  expect(any('yassine', 'new-ticket')).toContain(ticket.text)
})

test('السؤال يعرض التلميح الصحيح', () => {
  const w = play({ type: 'ASK', missionId: 'm1' }, { type: 'ASK', missionId: 'm1' })
  expect(of(w).filter((m) => m.hint).map((m) => [m.from, m.hint])).toEqual([
    ['salma', 'h1'],
    ['salma', 'h2'],
  ])
})

test('الانفجار من ياسين', () => {
  const w = play({ type: 'DEPLOY', missionId: 'm1', healthy: false }, { type: 'END_DAY' })
  const boom = of(w).find((m) => m.mood === 'bad')
  expect(boom.from).toBe('yassine')
  expect(any('yassine', 'explosion')).toContain(boom.text)
})

test('نهاية اليوم من الاثنين', () => {
  const last = of(play({ type: 'END_DAY' })).slice(-2)
  expect(last.map((m) => m.from)).toEqual(['salma', 'yassine'])
})

test('النشر والاستنزاف رسائل نظام', () => {
  const w = play({ type: 'DEPLOY', missionId: 'm1', healthy: true })
  expect(of(w).find((m) => m.from === 'system').text).toBe(copy.events.deployed)
})

test('التشغيل لا يزعج', () => {
  expect(of(play({ type: 'RUN', missionId: 'm1', passed: false }))).toHaveLength(of(start()).length)
})

test('الرسائل القديمة لا تتغير حين تصل رسائل جديدة', () => {
  const before = of(start())
  const after = of(play({ type: 'DEPLOY', missionId: 'm1', healthy: false }, { type: 'END_DAY' }))
  expect(after.slice(0, before.length)).toEqual(before)
})

describe('كل حدث له رسالة بلا خطأ', () => {
  const review = (verdict, score) => ({ type: 'REVIEW', missionId: 'm2', verdict, score })
  test('ارتداد وعلامات خاطئة وتراجع', () => {
    const w = play(
      { type: 'DEPLOY', missionId: 'm1', healthy: true },
      review('request-changes', { caught: false, falseMarks: 1, outcome: 'bad' }),
      { type: 'ASK', missionId: 'm3' },
      { type: 'ASK', missionId: 'm3' },
      { type: 'ROLLBACK', missionId: 'm3' },
    )
    const types = w.events.map((e) => e.type)
    expect(types).toEqual(expect.arrayContaining(['bounced', 'false-marks', 'rollback', 'drain', 'good']))
    for (const m of of(w)) expect(m.text, JSON.stringify(m)).toBeTruthy()
    expect(new Set(of(w).map((m) => m.id)).size).toBe(of(w).length)
  })
})
