import { describe, expect, test } from 'vitest'
import { newDay, reduce } from '../src/world/reducer.js'
import { BACKUP_KEY, SAVE_KEY, exportSave, importSave, loadWorld, saveWorld } from '../src/world/save.js'

const memory = (initial = {}) => {
  const data = { ...initial }
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v) }
}
const blocked = {
  getItem() {
    throw new Error('denied')
  },
  setItem() {
    throw new Error('denied')
  },
}
const missions = ['bug', 'pr', 'incident'].map((kind, i) => ({ id: `m${i + 1}`, kind, files: { 'a.js': '1' } }))
const world = reduce(newDay({ seed: 's', missions }), { type: 'DEPLOY', missionId: 'm1', healthy: false })
const without = (key) => {
  const copy = structuredClone(world)
  delete copy[key]
  return copy
}

test('المفاتيح كما في الخطة', () => expect([SAVE_KEY, BACKUP_KEY]).toEqual(['first-week/save', 'first-week/backup']))

test('حفظ ثم تحميل متطابق مع نتيجة منتظرة', () => {
  const storage = memory()
  expect(saveWorld(storage, world)).toBe(true)
  expect(world.pending).toHaveLength(1)
  expect(loadWorld(storage)).toEqual({ world, problem: null })
})

test('لا حفظ سابق', () => expect(loadWorld(memory())).toEqual({ world: null, problem: null }))

describe('حفظ غير صالح', () => {
  const bad = {
    'JSON تالف': '{"version":1,',
    'ليس كائنًا': '7',
    null: 'null',
    'إصدار آخر': JSON.stringify({ ...world, version: 2 }),
    'بلا مهام': JSON.stringify(without('missions')),
    'بلا أحداث': JSON.stringify(without('events')),
    'بلا منتظر': JSON.stringify(without('pending')),
    'بلا بذرة': JSON.stringify(without('seed')),
    'وقت ليس رقمًا': JSON.stringify({ ...world, minutes: '9' }),
    'مهمة ناقصة': JSON.stringify({ ...world, missions: { m1: world.missions.m1 } }),
    'مهمة بلا ملفات': JSON.stringify({ ...world, missions: { ...world.missions, m2: { ...world.missions.m2, files: null } } }),
    'ملف ليس نصًا': JSON.stringify({ ...world, missions: { ...world.missions, m2: { ...world.missions.m2, files: { 'a.js': 4 } } } }),
    'حالة مجهولة': JSON.stringify({ ...world, missions: { ...world.missions, m2: { ...world.missions.m2, status: 'x' } } }),
    'منتظر لمهمة غير موجودة': JSON.stringify({ ...world, pending: [{ at: 600, missionId: 'zz', good: true, falseMarks: 0 }] }),
    'طور مجهول': JSON.stringify({ ...world, phase: 'x' }),
    'مستوى مجهول': JSON.stringify({ ...world, level: 'x' }),
  }

  test.each(Object.entries(bad))('%s: تالف، والنسخة محفوظة حرفيًا', (_, text) => {
    const storage = memory({ [SAVE_KEY]: text })
    expect(loadWorld(storage)).toEqual({ world: null, problem: 'corrupt' })
    expect(storage.data[BACKUP_KEY]).toBe(text)
  })

  test.each(Object.entries(bad))('استيراد %s يرمي', (_, text) => expect(() => importSave(text)).toThrow())
})

test('تخزين محظور بلا استثناء', () => {
  expect(saveWorld(blocked, world)).toBe(false)
  expect(loadWorld(blocked)).toEqual({ world: null, problem: 'unavailable' })
  expect(saveWorld(null, world)).toBe(false)
  expect(loadWorld(null)).toEqual({ world: null, problem: 'unavailable' })
})

test('تالف والاحتياطي لا يُكتب: بلا استثناء', () => {
  const storage = { getItem: () => '{', setItem: blocked.setItem }
  expect(loadWorld(storage).problem).toBe('corrupt')
})

test('تصدير ثم استيراد متطابق', () => expect(importSave(exportSave(world))).toEqual(world))
