import { describe, expect, test } from 'vitest'
import { lines } from '../src/content/characters.js'
import { explainable, explanations } from '../src/content/explanations.js'
import { projectFiles } from '../src/content/project/index.js'
import { messagesOf } from '../src/ui/messages.js'
import { COST } from '../src/world/rules.js'
import { newDay, reduce } from '../src/world/reducer.js'
import { importSave } from '../src/world/save.js'

const missions = [
  { id: 'm1', kind: 'bug', files: {}, hints: [], lesson: 'L', story: { from: 'yassine', subject: 'S1', body: 'B' } },
  { id: 'm2', kind: 'pr', files: {}, hints: [], lesson: 'L', story: { from: 'salma', subject: 'S2', body: 'B' } },
  { id: 'm3', kind: 'incident', files: {}, hints: [], lesson: 'L', story: { from: 'yassine', subject: 'S3', body: 'B' } },
]
const play = (...actions) => actions.reduce(reduce, newDay({ seed: 's', missions }))
const explain = (fn, missionId = 'm1') => ({ type: 'EXPLAIN', missionId, fn })

describe('شرح سلمى لكل function', () => {
  test('كل function في المشروع لها شرح عربي', () => {
    const all = Object.values(projectFiles).flatMap(explainable)
    expect(all.length).toBe(21)
    for (const fn of all) expect(explanations[fn], fn).toMatch(/[؀-ۿ]/)
  })

  test('الشرح لا يذكر إلا ما في الملف، بالترتيب', () =>
    expect(explainable(projectFiles['cart.js'])).toEqual(['setQty', 'addItem', 'subtotal']))

  test('function لا نعرفها لا تظهر', () => expect(explainable('function mine() {}')).toEqual([]))
})

describe('الطلب في العالم', () => {
  test('يكلّف دقائقه ويُحفظ', () => {
    const w = play(explain('applyDiscount'))
    expect(w.minutes - play().minutes).toBe(COST.EXPLAIN)
    expect(w.missions.m1.explained).toEqual(['applyDiscount'])
  })

  test('السؤال نفسه مرة ثانية مجاني ولا يتكرر', () => {
    const once = play(explain('applyDiscount'))
    expect(reduce(once, explain('applyDiscount'))).toBe(once)
  })

  test('function مجهولة لا تكلّف شيئًا', () => {
    const w = play()
    expect(reduce(w, explain('nothing'))).toBe(w)
  })

  test('تصل رسالة من سلمى فيها الشرح', () => {
    const w = play(explain('applyDiscount'))
    const message = messagesOf(w, missions).at(-1)
    expect(message.from).toBe('salma')
    expect(Object.values(lines.salma.explain).flat()).toContain(message.text)
    expect(message.subject).toBe('applyDiscount')
    expect(message.hint).toBe(explanations.applyDiscount)
  })
})

describe('الحفظ', () => {
  const world = play()
  test('حفظ قديم بلا explained صالح', () => {
    const old = { ...world, missions: { ...world.missions, m1: { ...world.missions.m1 } } }
    delete old.missions.m1.explained
    expect(() => importSave(JSON.stringify(old))).not.toThrow()
  })
  test('explained ليست قائمة نصوص: تالف', () => {
    const bad = { ...world, missions: { ...world.missions, m1: { ...world.missions.m1, explained: [3] } } }
    expect(() => importSave(JSON.stringify(bad))).toThrow()
  })
})
