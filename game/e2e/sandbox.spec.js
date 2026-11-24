import { expect, test } from '@playwright/test'

const files = { 'a.js': 'module.exports = { n: 1 }' }
const run = (page, job) => page.evaluate((j) => window.runInBrowser(j), { files, ...job })
const snippet = (page, source, rest) => run(page, { snippet: source, ...rest })
const hits = async (page) => (await page.request.get('/probe-hits')).json()

test.beforeEach(async ({ page }) => {
  await page.goto('/e2e/sandbox.html')
  await page.waitForFunction(() => window.runInBrowser, null, { timeout: 5000 })
})

test('يشغّل الفحوص', async ({ page }) => {
  const r = await run(page, {
    checks: [
      { id: 'x', name: 'x', source: "assert.equal(require('./a.js').n, 1)" },
      { id: 'y', name: 'y', source: "assert.equal(require('./a.js').n, 2)" },
    ],
  })
  expect(r.status).toBe('done')
  expect(r.checks.map((c) => c.status)).toEqual(['pass', 'fail'])
})

test('حلقة لانهائية لا تجمّد الصفحة', async ({ page }) => {
  const { r, ticks } = await page.evaluate(async () => {
    let ticks = 0
    const timer = setInterval(() => ticks++, 20)
    const r = await window.runInBrowser({ files: {}, snippet: "console.log('قبل'); while(true){}", timeoutMs: 800 })
    clearInterval(timer)
    return { r, ticks }
  })
  expect(r.status).toBe('timeout')
  expect(r.logs).toEqual(['قبل'])
  expect(ticks).toBeGreaterThan(15)
})

test('وعد لا ينتهي', async ({ page }) =>
  expect((await snippet(page, 'await new Promise(()=>{})', { timeoutMs: 400 })).status).toBe('timeout'))

test('وعد مرفوض بلا انتظار', async ({ page }) => {
  const r = await snippet(page, "Promise.reject(new Error('declined'))")
  expect(r.status).toBe('done')
  expect(r.logs.join()).toContain('declined')
})

test('الخطأ النحوي لا يصل إلى التشغيل', async ({ page }) =>
  expect((await run(page, { files: { 'a.js': 'const = 1' } })).syntax).toMatchObject({ file: 'a.js', line: 1 }))

test('لا DOM ولا تخزين', async ({ page }) =>
  expect((await snippet(page, 'console.log(typeof document, typeof localStorage, typeof parent)')).logs).toEqual([
    'undefined undefined undefined',
  ]))

test('لا تبقى iframes بعد التشغيل', async ({ page }) => {
  await snippet(page, '1')
  await snippet(page, 'while(true){}', { timeoutMs: 200 })
  expect(await page.locator('iframe').count()).toBe(0)
})

test('نص </script> في كود اللاعب لا يكسر العزل', async ({ page }) =>
  expect((await snippet(page, "console.log('</script><b>')")).logs).toEqual(['</script><b>']))

const probes = {
  fetch: (url) => `await fetch('${url}', { mode: 'no-cors' })`,
  xhr: (url) => `await new Promise(r => { const x = new XMLHttpRequest(); x.onloadend = r; x.open('GET', '${url}'); x.send() })`,
  importScripts: (url) => `importScripts('${url}')`,
  dynamicImport: (url) => `await import('${url}')`,
  websocket: (url) => `await new Promise(r => { const w = new WebSocket('${url}'.replace('http', 'ws')); w.onerror = w.onopen = r })`,
  nestedWorker: (url) => `
    const b = URL.createObjectURL(new Blob(["fetch('${url}',{mode:'no-cors'}).finally(()=>postMessage(1))"]))
    await new Promise(r => { const w = new Worker(b); w.onmessage = w.onerror = r })`,
}

for (const [name, code] of Object.entries(probes)) {
  test(`الشبكة محجوبة: ${name}`, async ({ page, baseURL }) => {
    const blocked = `${baseURL}/probe/${name}-inside`
    await snippet(page, code(blocked), { timeoutMs: 3000 })

    // Control: the very same probe, unsandboxed, must reach the server.
    const control = `${baseURL}/probe/${name}-control`
    await page.evaluate(async (source) => {
      const body = `(async()=>{${source}})().catch(()=>{}).finally(()=>postMessage(1))`
      const w = new Worker(URL.createObjectURL(new Blob([body])))
      await new Promise((r) => (w.onmessage = w.onerror = r))
    }, code(control))

    await page.waitForTimeout(300)
    const seen = await hits(page)
    expect(seen.some((u) => u.includes(`${name}-control`)), 'الضابط يجب أن يصل').toBe(true)
    expect(seen.some((u) => u.includes(`${name}-inside`)), 'المعزول يجب ألا يصل').toBe(false)
  })
}
