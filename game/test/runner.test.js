import { expect, test } from 'vitest'
import { runInNode } from '../src/runner/nodeRun.js'

const files = { 'a.js': 'module.exports = { n: 1, list: [] }', 'b.js': "module.exports = require('./a.js').n + 1" }
const check = (source) => ({ id: 'c', name: 'c', source })
const run = (over) => runInNode({ files, ...over })

test('يحل require بين الملفات', async () =>
  expect((await run({ checks: [check("assert.equal(require('./b.js'), 2)")] })).checks[0].status).toBe('pass'))

test('الفشل يحمل المتوقع والفعلي', async () =>
  expect((await run({ checks: [check("assert.equal(require('./b.js'), 3)")] })).checks[0].message).toMatch(/3.*2|2.*3/s))

test('لا تتسرب الحالة بين الفحوص', async () => {
  const s = "const a=require('./a.js'); a.list.push(1); assert.equal(a.list.length, 1)"
  expect((await run({ checks: [check(s), check(s)] })).checks.map((c) => c.status)).toEqual(['pass', 'pass'])
})

test('حلقة لانهائية', async () => expect((await run({ snippet: 'while(true){}' })).status).toBe('timeout'))

test('وعد لا ينتهي', async () =>
  expect((await run({ snippet: 'await new Promise(()=>{})' })).status).toBe('timeout'))

test('السجل قبل المهلة لا يضيع', async () =>
  expect((await run({ snippet: "console.log('قبل'); while(true){}" })).logs).toEqual(['قبل']))

test('وعد مرفوض بلا انتظار لا يُسقط التشغيل', async () => {
  const r = await run({
    snippet: "Promise.reject(new Error('x')); await new Promise(r=>setTimeout(r,20)); console.log('حي')",
  })
  expect(r.status).toBe('done')
  expect(r.logs.join()).toContain('حي')
  expect(r.logs.join()).toContain('Unhandled')
})

test('رفض في آخر سطر يظهر في السجل', async () =>
  expect((await run({ snippet: "Promise.reject(new Error('declined'))" })).logs.join()).toContain('declined'))

test('خطأ في جرّب يظهر في السجل', async () => {
  const r = await run({ snippet: 'null.x' })
  expect(r.status).toBe('done')
  expect(r.logs.join()).toContain('TypeError')
})

test('ملف فارغ يفشل الفحص فقط', async () => {
  const r = await run({ files: { ...files, 'a.js': '' }, checks: [check("assert.equal(require('./b.js'), 2)")] })
  expect(r.status).toBe('done')
  expect(r.checks[0].status).toBe('fail')
})

test('ملف غير موجود رسالة واضحة', async () =>
  expect((await run({ checks: [check("require('./zz.js')")] })).checks[0].message).toContain('./zz.js'))

test('حد السجل 200', async () =>
  expect((await run({ snippet: 'for(let i=0;i<5000;i++)console.log(i)' })).logs.length).toBe(200))

test('الكائنات تُطبع بشكل مقروء', async () =>
  expect((await run({ snippet: 'console.log({a:[1,undefined]}, "س", undefined)' })).logs[0]).toBe('{ a: [1, undefined] } س undefined'))

test('الخطأ النحوي بسطره', async () => {
  const r = await run({ files: { 'a.js': 'const x = 1\nconst y = ;' }, checks: [] })
  expect(r.status).toBe('syntax-error')
  expect(r.syntax).toMatchObject({ file: 'a.js', line: 2 })
})

test('الخطأ النحوي في جرّب', async () =>
  expect((await run({ snippet: 'let = = 3' })).syntax).toMatchObject({ file: 'snippet', line: 1 }))

test('assert.rejects يتطلب رفضًا', async () => {
  const r = await run({
    checks: [check("await assert.rejects(Promise.reject(new Error('x')))"), check('await assert.rejects(Promise.resolve(1))')],
  })
  expect(r.checks.map((c) => c.status)).toEqual(['pass', 'fail'])
})

test('assert.deepEqual و ok', async () => {
  const r = await run({ checks: [check('assert.deepEqual([{a:1}], [{a:1}])'), check('assert.deepEqual([1],[2])'), check('assert.ok(0)')] })
  expect(r.checks.map((c) => c.status)).toEqual(['pass', 'fail', 'fail'])
})

test('الفحص يعدّ التحققات التي نجحت قبل الفشل', async () => {
  const s = "assert.equal(1, 1); assert.ok(true); assert.equal(require('./b.js'), 3); assert.equal(1, 1)"
  const [result] = (await run({ checks: [check(s)] })).checks
  expect(result).toMatchObject({ status: 'fail', passed: 2 })
})

test('العدّ يبدأ من الصفر في كل فحص', async () => {
  const s = 'assert.equal(1, 1); assert.equal(1, 1)'
  expect((await run({ checks: [check(s), check(s)] })).checks.map((c) => c.passed)).toEqual([2, 2])
})
