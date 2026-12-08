import { describe, expect, test } from 'vitest'
import { lines } from '../src/content/characters.js'
import { copy } from '../src/content/copy.js'
import { glossary } from '../src/content/glossary.js'
import { explanations } from '../src/content/explanations.js'
import { patterns } from '../src/content/patterns.js'
import { stories } from '../src/content/stories.js'
import { splitTerms, termsIn } from '../src/ui/terms.js'

// Every piece of text the player can read, functions called with sample values.
function strings(value) {
  if (typeof value === 'string') return [value]
  if (typeof value === 'function') return strings(value('X', 'Y'))
  if (Array.isArray(value)) return value.flatMap(strings)
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings)
  return []
}
const gameText = [
  ...strings(copy),
  ...patterns.flatMap((p) => [...p.hints, p.lesson]),
  ...Object.values(stories).flatMap((s) => [s.subject, s.body]),
  ...strings(lines),
  ...Object.values(explanations),
]

describe('splitTerms', () => {
  test('يفصل المصطلحات بين علامتي `', () => {
    expect(splitTerms('الـ `array` يُمرَّر by reference')).toEqual([
      { text: 'الـ ' },
      { term: 'array' },
      { text: ' يُمرَّر by reference' },
    ])
  })
  test('نص بلا مصطلحات يبقى كما هو', () => {
    expect(splitTerms('لا شيء هنا')).toEqual([{ text: 'لا شيء هنا' }])
  })
  test('علامة ` وحيدة لا تكسر النص', () => {
    expect(splitTerms('a ` b')).toEqual([{ text: 'a ` b' }])
  })
})

describe('termsIn', () => {
  test('يجمع المصطلحات المعروفة مرة واحدة، بترتيب ظهورها', () => {
    expect(termsIn(['`object` ثم `array`', 'و`array` مرة أخرى']).map((t) => t.term)).toEqual(['object', 'array'])
  })
  test('يرفق الشرح العربي من القاموس', () => {
    expect(termsIn(['`array`'])[0].meaning).toBe(glossary.array)
  })
})

describe('قاعدة المصطلحات', () => {
  test('كل مصطلح بين علامتي ` له شرح في القاموس', () => {
    const missing = gameText.flatMap(splitTerms).filter((p) => p.term && !glossary[p.term])
    expect(missing).toEqual([])
  })

  test('كل شرح في القاموس عربي ومستعمل في اللعبة', () => {
    const used = new Set(gameText.flatMap(splitTerms).map((p) => p.term))
    for (const [term, meaning] of Object.entries(glossary)) {
      expect(meaning, term).toMatch(/[؀-ۿ]/)
      expect(used.has(term), term).toBe(true)
    }
  })

  // The words developers say in English must not be translated.
  const translated = [
    /مصفوف/, /كائن/, /بالمرجع/, /(^|\s)وعد/, /الوعود/, /دالة/, /اختبار/, /الحلقات/,
    /غير متزامن/, /انشر/, /ننشر/, /نشرت/, /نشرناه/, /النشر/, /الإنتاج/,
    /تذكر[ةه]/, /تراجع/, /رمز اليوم/, /خطأ في كتابة الكود/,
  ]
  test.each(translated.map((re) => [String(re), re]))('لا ترجمة لمصطلح تقني: %s', (_, re) => {
    expect(gameText.filter((text) => re.test(text))).toEqual([])
  })
})
