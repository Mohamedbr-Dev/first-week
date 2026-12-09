import { expect, test } from 'vitest'
import { scoreReview } from '../src/engine/review.js'

const faulty = [{ file: 'a.js', line: 6 }]
const at = (...lines) => lines.map((line) => ({ file: 'a.js', line }))
const score = (marked, verdict = 'request-changes') => scoreReview({ faulty, marked, verdict })

test('السطر نفسه', () => expect(score(at(6))).toEqual({ caught: true, falseMarks: 0, outcome: 'good' }))

test('سطر مجاور', () => expect(score(at(7)).outcome).toBe('good'))

test('سطران بعيدًا', () => expect(score(at(8))).toEqual({ caught: false, falseMarks: 1, outcome: 'bad' }))

test('علامة خاطئة واحدة مقبولة', () =>
  expect(score(at(6, 12))).toEqual({ caught: true, falseMarks: 1, outcome: 'good' }))

test('تعليم كل السطور', () => expect(score(at(1, 2, 3, 4, 5, 6, 7, 8)).outcome).toBe('bad'))

test('بلا علامات', () => expect(score([]).outcome).toBe('bad'))

test('اعتماد رغم التعليم', () => expect(score(at(6), 'approve').outcome).toBe('bad'))

test('ملف آخر', () =>
  expect(scoreReview({ faulty, marked: [{ file: 'b.js', line: 6 }], verdict: 'request-changes' }).caught).toBe(false))

test('يلزم كل سطر معيب', () => {
  const two = [...faulty, { file: 'a.js', line: 20 }]
  expect(scoreReview({ faulty: two, marked: at(6), verdict: 'request-changes' }).caught).toBe(false)
})
