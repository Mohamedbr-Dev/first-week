import { afterEach, describe, expect, it } from 'vitest'
import { characters, lines } from '../src/content/characters.js'
import { hiddenChecks, visibleChecks } from '../src/content/checks.js'
import { copy } from '../src/content/copy.js'
import { explanations } from '../src/content/explanations.js'
import { glossary } from '../src/content/glossary.js'
import { getLocale, localized, setLocale } from '../src/content/locale.js'
import { patterns } from '../src/content/patterns.js'
import { stories } from '../src/content/stories.js'
import { buildMissions } from '../src/ui/day.js'

const modules = { copy, characters, lines, stories, visibleChecks, hiddenChecks, patterns, explanations, glossary }
const ARABIC = /[؀-ۿ]/

/** A plain copy of a localized value in one language, functions called with sample arguments. */
function snapshot(value, lang) {
  setLocale(lang)
  const walk = (v) => {
    if (typeof v === 'function') return walk(v('X', 'Y', 'Z'))
    if (Array.isArray(v)) return v.map(walk)
    if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).map((k) => [k, walk(v[k])]))
    return v
  }
  return walk(value)
}

/** The shape of a value: keys, array lengths and types, without the text. */
function shape(v) {
  if (Array.isArray(v)) return v.map(shape)
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).map((k) => [k, shape(v[k])]))
  return typeof v
}

/** Every string in a value. */
const strings = (v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [])

afterEach(() => setLocale('ar'))

describe('locale', () => {
  it('starts in Arabic and ignores unknown languages', () => {
    expect(getLocale()).toBe('ar')
    setLocale('fr')
    expect(getLocale()).toBe('ar')
  })

  it('reads from the active language on every access', () => {
    const text = localized({ ar: { hi: 'أهلًا' }, en: { hi: 'Hi' } })
    expect(text.hi).toBe('أهلًا')
    setLocale('en')
    expect(text.hi).toBe('Hi')
    expect(Object.keys(text)).toEqual(['hi'])
    expect(Object.hasOwn(text, 'hi')).toBe(true)
  })

  it('keeps arrays working as arrays', () => {
    const list = localized({ ar: ['أ', 'ب'], en: ['a', 'b'] })
    setLocale('en')
    expect(list.map((x) => x.toUpperCase())).toEqual(['A', 'B'])
    expect([...list]).toEqual(['a', 'b'])
    expect(list.find((x) => x === 'b')).toBe('b')
  })

  it('refuses a table without both languages', () => {
    expect(() => localized({ ar: {} })).toThrow(/en/)
  })
})

describe.each(Object.entries(modules))('%s', (name, value) => {
  it('has the same shape in Arabic and English', () => {
    expect(shape(snapshot(value, 'en'))).toEqual(shape(snapshot(value, 'ar')))
  })

  it('has no Arabic left in English', () => {
    const left = strings(snapshot(value, 'en')).filter((s) => ARABIC.test(s))
    expect(left).toEqual([])
  })
})

describe('missions', () => {
  it('build the same day in both languages, only the text differs', () => {
    const ar = buildMissions('abc123')
    setLocale('en')
    const en = buildMissions('abc123')
    expect(en.map((m) => [m.id, m.siteId, m.kind])).toEqual(ar.map((m) => [m.id, m.siteId, m.kind]))
    expect(strings(en.map((m) => m.story)).some((s) => ARABIC.test(s))).toBe(false)
  })
})
