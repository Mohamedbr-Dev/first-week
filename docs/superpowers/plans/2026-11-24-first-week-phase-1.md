# «أسبوعك الأول» — خطة تنفيذ المرحلة 1

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** أول 15 دقيقة قابلة للعب: يوم عمل واحد فيه خطأ عميل، ومراجعة PR، وحادثة إنتاج، مع تشغيل حقيقي لكود اللاعب داخل المتصفح.

**Architecture:** تطبيق ثابت في `game/` بلا خادم. كود اللاعب يعمل في Web Worker داخل iframe معزول بـ CSP. المهام تُولَّد من أنماط أخطاء منتقاة تمر ببوابة جودة قبل كل تشغيل أو بناء. حالة العالم reducer خالص.

**Tech Stack:** React 19، Vite 8، Vitest 5، CodeMirror 6، acorn 8، `diff`، framer-motion، `@fontsource/cairo`، Playwright على Edge المثبت في ويندوز.

**Spec:** `docs/superpowers/specs/2026-11-24-first-week-simulator-design.md`

## Global Constraints

- لا AI ولا API key ولا خادم ولا قاعدة بيانات ولا طلب شبكة خارجي أثناء اللعب.
- الواجهة والحوار بعربية بسيطة (`lang="ar" dir="rtl"`). الكود والمصطلحات ورسائل أخطاء JavaScript بالإنجليزية واتجاهها LTR.
- كل نص عربي في `game/src/content/`، لا داخل مكونات الواجهة.
- لا يُحذف ولا يُعدّل أي ملف خارج `game/` و`docs/`. لا تُنقل صور أو أصوات قديمة.
- Node 24. الكود ESM، إلا `host.js` وملفات المشروع الأساس (CommonJS كنص).
- `engine/` و`world/` دوال خالصة: لا `Date.now` ولا `Math.random` ولا DOM.
- commits محلية على الفرع الحالي فقط. لا push ولا نشر.
- كل الأوامر من داخل `game/`.

## Review Focus

1. وعد مرفوض لا ينتظره أحد، أو وعد لا ينتهي ← نتيجة مفهومة، لا انهيار ولا تعليق (المهمة 1 و2).
2. اللاعب يمسح ملفًا أو يحذف `module.exports` ← فحوص فاشلة برسالة، والواجهة تبقى سليمة (المهمة 1).
3. `console.log` داخل حلقة ضخمة ← حد أقصى 200 سطر (المهمة 1).
4. نقر مزدوج على «شغّل» أو «انشر» ← فعل واحد وكلفة زمن واحدة (المهمة 8).
5. التخزين محظور أو اللعبة مفتوحة في تبويبين ← تستمر اللعبة مع تنبيه، بلا فقد صامت (المهمة 7 و8).

## خريطة الملفات

```
game/
  package.json  vite.config.js  playwright.config.js  index.html
  scripts/buildMissions.js        بوابة الجودة ← generated/missions.json (في .gitignore)
  src/runner/host.js              منفّذ الفحوص، سكربت بلا import/export
  src/runner/nodeRun.js           تشغيل host في worker_threads
  src/runner/browserRun.js        تشغيل host في iframe + Worker
  src/runner/syntax.js            كشف الخطأ النحوي
  src/engine/rng.js  mutate.js  gate.js  generate.js  review.js
  src/world/reducer.js  rules.js  save.js
  src/content/project/*.js        8 ملفات سليمة (تُستورد ?raw)
  src/content/checks.js  patterns.js  characters.js  copy.js
  src/ui/*.jsx  *.css
  test/                           Vitest
  e2e/                            Playwright
```

## الأنواع المشتركة

```js
Files       = Record<path, source>
Check       = { id, name, source }          // جسم async function(require, assert)
CheckResult = { id, name, status: 'pass'|'fail', message?: string }
RunResult   = { status: 'done'|'syntax-error'|'timeout'|'crash',
                checks: CheckResult[], logs: string[],
                syntax?: { file, line, message } }
Site = { id, kind: 'bug'|'pr'|'incident', difficulty: 1|2, patternId,
         file, find, replace, symptomCheckId, expectVisible: 'pass'|'fail',
         prBefore?: string }
Pattern = { id, lesson, hints: [string, string, string] }
Mission = { id, siteId, kind, difficulty, files, story: { from, subject, body },
            hints, lesson, faultyLines: { file, line }[], prBefore?: string }
```

---

### Task 1: الهيكل ومنفّذ الفحوص

**Files:** Create `game/package.json`, `game/vite.config.js`, `game/index.html`, `game/.gitignore`, `game/src/runner/host.js`, `game/src/runner/nodeRun.js`, `game/src/runner/syntax.js` · Test `game/test/runner.test.js`

**Interfaces — Produces:**
- `host.js` يضبط `globalThis.__host = { executeChecks(files, checks, onLog), runSnippet(files, source, onLog) }`، وكلاهما async. كل فحص يحصل على سجل وحدات جديد.
- `runInNode({ files, checks?, snippet?, timeoutMs = 1500 }): Promise<RunResult>`
- `findSyntaxError(files): { file, line, message } | null` (acorn، `sourceType: 'script'`, `allowReturnOutsideFunction: true`)
- `assert`: `equal`, `deepEqual` (مقارنة JSON)، `ok`, `rejects(promise)`.

- [ ] **Step 1:** أنشئ الهيكل وثبّت الحزم. `vite.config.js`: `base: './'`. السكربتات: `missions` = `node scripts/buildMissions.js`، و`test` = `vitest run`، و`e2e` = `playwright test`. (`predev`/`prebuild`/`pretest` تضاف في المهمة 4.)
- [ ] **Step 2:** اكتب الاختبارات الفاشلة:

```js
const files = { 'a.js': 'module.exports = { n: 1, list: [] }', 'b.js': "module.exports = require('./a.js').n + 1" }
const check = (source) => ({ id: 'c', name: 'c', source })
const run = (over) => runInNode({ files, ...over })

test('يحل require بين الملفات', async () =>
  expect((await run({ checks: [check("assert.equal(require('./b.js'), 2)")] })).checks[0].status).toBe('pass'))
test('الفشل يحمل المتوقع والفعلي', async () =>
  expect((await run({ checks: [check("assert.equal(require('./b.js'), 3)")] })).checks[0].message).toMatch(/3.*2|2.*3/s))
test('لا تتسرب الحالة بين الفحوص', async () => {
  const s = "const a=require('./a.js'); a.list.push(1); assert.equal(a.list.length, 1)"
  expect((await run({ checks: [check(s), check(s)] })).checks.map(c => c.status)).toEqual(['pass', 'pass'])
})
test('حلقة لانهائية', async () => expect((await run({ snippet: 'while(true){}' })).status).toBe('timeout'))
test('وعد لا ينتهي', async () => expect((await run({ snippet: 'await new Promise(()=>{})' })).status).toBe('timeout'))
test('وعد مرفوض بلا انتظار لا يُسقط التشغيل', async () => {
  const r = await run({ snippet: "Promise.reject(new Error('x')); await new Promise(r=>setTimeout(r,20)); console.log('حي')" })
  expect(r.status).toBe('done'); expect(r.logs.join()).toContain('حي'); expect(r.logs.join()).toContain('Unhandled')
})
test('ملف فارغ يفشل الفحص فقط', async () => {
  const r = await run({ files: { ...files, 'a.js': '' }, checks: [check("assert.equal(require('./b.js'), 2)")] })
  expect(r.status).toBe('done'); expect(r.checks[0].status).toBe('fail')
})
test('ملف غير موجود رسالة واضحة', async () =>
  expect((await run({ checks: [check("require('./zz.js')")] })).checks[0].message).toContain('./zz.js'))
test('حد السجل 200', async () =>
  expect((await run({ snippet: "for(let i=0;i<5000;i++)console.log(i)" })).logs.length).toBe(200))
test('الخطأ النحوي بسطره', async () => {
  const r = await run({ files: { 'a.js': 'const x = 1\nconst y = ;' }, checks: [] })
  expect(r.status).toBe('syntax-error'); expect(r.syntax).toMatchObject({ file: 'a.js', line: 2 })
})
```

- [ ] **Step 3:** `npx vitest run test/runner.test.js` ← FAIL.
- [ ] **Step 4:** نفّذ. التحويل إلى وحدات عبر `new Function('module','exports','require','console', src)`. دعم `./x` و`./x.js`.
- [ ] **Step 5:** الأمر نفسه ← 10 PASS.
- [ ] **Step 6:** `git add game && git commit -m "feat(game): scaffold and check runner"`

---

### Task 2: العزل في المتصفح

**Files:** Create `game/src/runner/browserRun.js`, `game/playwright.config.js`, `game/e2e/sandbox.html`, `game/e2e/sandbox.spec.js`

**Interfaces — Consumes:** `host.js?raw`, `findSyntaxError`. **Produces:** `runInBrowser({ files, checks?, snippet?, timeoutMs = 1500 }): Promise<RunResult>`، بالشكل نفسه كـ `runInNode`.

طريقة ثبتت بتجربة ضابطة في Chromium (2026-11-24)، استعملها حرفيًا:
- iframe بـ `sandbox="allow-scripts"` و`srcdoc`، وWorker من `blob:` داخله، و`terminate()` عند المهلة.
- CSP: `default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'`
- اقبل الرسائل فقط عندما `event.source === iframe.contentWindow` وتطابق `id` التشغيل. أزل الـ iframe بعد كل تشغيل.
- إن لم يصل رد خلال `timeoutMs + 3000` فالنتيجة `crash`.

- [ ] **Step 1:** اختبارات Playwright (`channel: 'msedge'`، وخادم Vite عبر `webServer`). صفحة الاختبار تعرّض `window.runInBrowser`:
  - `assert.equal` ناجح ← `done` و`pass`.
  - `while(true){}` ← `timeout`، وعدّاد `setInterval` في الصفحة الأم استمر أثناءها.
  - لكل من `fetch(location-أصل-الخادم, {mode:'no-cors'})` و`importScripts` و`import()` و`WebSocket` وWorker متداخل: خادم الاختبار يسجّل الطلبات على `/probe`، والتوقع صفر طلبات. **ضابط إلزامي:** الطلب نفسه من الصفحة الأم يُسجَّل، وإلا فالاختبار لا يثبت شيئًا.
  - `typeof localStorage` و`typeof document` داخل الكود ← `undefined`.
  - وعد مرفوض بلا انتظار ← `done`.
- [ ] **Step 2:** `npx playwright test e2e/sandbox.spec.js` ← FAIL.
- [ ] **Step 3:** نفّذ `browserRun.js`.
- [ ] **Step 4:** الأمر نفسه ← PASS.
- [ ] **Step 5:** `git add game && git commit -m "feat(game): isolated in-browser runner"`

---

### Task 3: المشروع الأساس وفحوصه

**Files:** Create `game/src/content/project/{money,cart,discount,shipping,stock,retry,payment,orders}.js`, `game/src/content/project/index.js`, `game/src/content/checks.js` · Test `game/test/project.test.js`

**Interfaces — Produces:** `projectFiles: Files`؛ `visibleChecks: Check[]`؛ `hiddenChecks: Check[]`. `index.js` يقرأ بـ `?raw` (يعمل تحت Vite وVitest)، و`buildMissions.js` يحمّله بـ `ssrLoadModule` من خادم Vite بوضع `middlewareMode`، ليستعمل الاستيراد نفسه.

| الملف | التصدير | السلوك |
|---|---|---|
| `money` | `round2(n)` | تقريب لخانتين |
| `cart` | `addItem(cart, item)`, `setQty(cart, id, qty)`, `subtotal(cart)` | تعيد سلة جديدة ولا تغيّر الأصل. `setQty` بكمية `undefined` تعني 1، و`0` تحذف العنصر |
| `discount` | `applyDiscount(cart, percent)` | سلة جديدة، والأصل لا يتغير |
| `shipping` | `shippingFee(subtotal, settings)` | مجاني من `settings.freeFrom ?? 50`. القيمة `0` تعني مجاني دائمًا. غير ذلك 7 |
| `stock` | `reserve(stock, id, qty)` | مخزون جديد، أو `Error('out of stock')` |
| `retry` | `withRetry(fn, times)` | يعيد المحاولة عند الرفض |
| `payment` | `chargeOnce(order, gateway, ledger)` | لا يحصّل مرتين لنفس `order.id` (`ledger` من نوع Set) |
| `orders` | `placeOrder(order, { gateway, ledger })` | ينتظر التحصيل ثم `{ ...order, status: 'paid' }`. رفض البطاقة يرفض الوعد |

- [ ] **Step 1:** اختبارات: كل `visibleChecks` و`hiddenChecks` تنجح على `projectFiles` عبر `runInNode`. المعرفات فريدة. 8 ملفات. الفحوص الخفية الإلزامية بمعرفاتها: `discount-original-untouched`, `add-original-untouched`, `free-from-zero`, `qty-zero-removes`, `declined-not-paid`, `no-double-charge`.
- [ ] **Step 2:** `npx vitest run test/project.test.js` ← FAIL.
- [ ] **Step 3:** نفّذ. لكل ملف فحص ظاهر واحد على الأقل للمسار السعيد فقط (الفحوص الظاهرة ناقصة عمدًا).
- [ ] **Step 4:** ← PASS.
- [ ] **Step 5:** `git add game && git commit -m "feat(game): base project and checks"`

---

### Task 4: المولّد وأنماط الأخطاء وبوابة الجودة

**Files:** Create `game/src/engine/{rng,mutate,gate,generate}.js`, `game/src/content/patterns.js`, `game/scripts/buildMissions.js` · Test `game/test/engine.test.js`, `game/test/patterns.test.js` · Modify `game/package.json` (`predev`, `prebuild`, `pretest` = `npm run missions`)

**Interfaces — Produces:**
- `createRng(seed: string): { next(): number, pick(arr) }` (xmur3 + mulberry32)
- `applySite(files, site): { files, faultyLines }`. يرمي `Error` إن لم يظهر `find` مرة واحدة بالضبط.
- `checkSite(site, ctx): Promise<{ ok: boolean, reasons: string[] }>` و`ctx = { files, visible, hidden, run }`
- `generateDay({ seed, level: 'support'|'solo'|null, sites, patterns, stories }): Mission[]`. دائمًا 3 بالترتيب bug، pr، incident. الأولى صعوبة 1. `solo` ← صعوبة 2 للباقي، وغير ذلك 1.
- `sites`, `patterns`. القصص `stories[siteId]` تأتي من المهمة 6، والاختبارات هنا تستعمل قصصًا وهمية.

المواقع:

| id | النوع | صعوبة | النمط | الكسر | العَرَض | الظاهر |
|---|---|---|---|---|---|---|
| `bug-discount` | bug | 1 | shared-mutation | `discount` يغيّر الأصل | `discount-original-untouched` | pass |
| `bug-additem` | bug | 1 | shared-mutation | `addItem` يستعمل push على الأصل | `add-original-untouched` | pass |
| `pr-shipping` | pr | 1 | zero-as-empty | `??` ← `\|\|` في `shipping` | `free-from-zero` | pass |
| `pr-setqty` | pr | 2 | zero-as-empty | `??` ← `\|\|` في `setQty` | `qty-zero-removes` | pass |
| `inc-await` | incident | 1 | missing-await | حذف `await` في `placeOrder` | `declined-not-paid` | pass |
| `inc-double` | incident | 2 | double-run | حذف شرط `ledger.has` | `no-double-charge` | pass |

`prBefore` نسخة أقدم من الملف قبل الميزة، يجب أن تختلف عن الملف المكسور في 4 أسطر على الأقل حتى لا يكون السطر المعيب وحيدًا.

- [ ] **Step 1:** الاختبارات الفاشلة:

```js
test('البذرة نفسها تعطي اليوم نفسه', () => expect(day('s1')).toEqual(day('s1')))
test('البذور المختلفة تصل إلى خطأي العميل معًا', () =>
  expect(new Set([...Array(20).keys()].map(i => day('s' + i)[0].siteId))).toEqual(new Set(['bug-discount', 'bug-additem'])))
test('solo يرفع صعوبة ما بعد الأولى', () => expect(day('s', 'solo').map(m => m.difficulty)).toEqual([1, 2, 2]))
test('find مكرر يُرفض', () => expect(() => applySite({ 'a.js': 'x x' }, { file: 'a.js', find: 'x', replace: 'y' })).toThrow())
test.each(sites)('$id يجتاز البوابة', async s => expect(await checkSite(s, ctx)).toEqual({ ok: true, reasons: [] }))
// البوابة نفسها يجب أن ترفض: كسرًا لا أثر له، وكسرًا يعلّق، وعَرَضًا لا يظهر، وكسرًا تكشفه الفحوص الظاهرة
test.each(badSites)('البوابة ترفض $why', async ({ site }) => expect((await checkSite(site, ctx)).ok).toBe(false))
// لكل موقع إصلاحان صحيحان مكتوبان بصيغتين مختلفتين عن الأصل
test.each(alternativeFixes)('$siteId يقبل: $label', async ({ files }) =>
  expect((await runInNode({ files, checks: hiddenChecks })).checks.every(c => c.status === 'pass')).toBe(true))
```

- [ ] **Step 2:** `npx vitest run test/engine.test.js test/patterns.test.js` ← FAIL.
- [ ] **Step 3:** نفّذ. `checkSite` يتحقق من: نجاح الأصل، سقوط فحص خفي، سقوط `symptomCheckId` تحديدًا، `status === 'done'`، وتطابق `expectVisible`. `buildMissions.js` يخرج برمز 1 ويطبع الأسباب إن رُفض أي موقع.
- [ ] **Step 4:** ← PASS، و`npm run missions` يطبع `6/6`.
- [ ] **Step 5:** `git add game && git commit -m "feat(game): seeded generator with quality gate"`

---

### Task 5: العالم والعواقب

**Files:** Create `game/src/world/{rules,reducer}.js`, `game/src/engine/review.js` · Test `game/test/world.test.js`, `game/test/review.test.js`

**Interfaces — Produces:**
- `newDay({ seed, missions }): World`
- `reduce(world, action): World`. الأفعال: `EDIT{missionId,file,source}`, `RUN{missionId,passed}`, `ASK{missionId}`, `DEPLOY{missionId,healthy}`, `REVIEW{missionId,verdict,score}`, `ROLLBACK{missionId}`, `SET_LEVEL{level,missions}`, `END_DAY`.
- `scoreReview({ faulty, marked, verdict }): { caught: boolean, falseMarks: number, outcome: 'good'|'bad' }`
- `levelAfterFirst({ healthy, hintsUsed }): 'solo'|'support'`. `solo` = أول نشر سليم وبلا أسئلة. يُحسب مرة واحدة عند أول نشر للمهمة الأولى ولا يُعرض على اللاعب، لأن النتيجة لم تظهر بعد. الواجهة تستدعي `generateDay` بهذا المستوى ثم ترسل `SET_LEVEL` قبل `DEPLOY`، فتُستبدل المهمتان المقفلتان 2 و3 فقط.

```js
World = { version: 1, seed, minutes, trust, satisfaction, level, phase: 'work'|'summary',
          missions: Record<id, { status: 'locked'|'open'|'deployed'|'solved'|'rolled-back'|'unfinished',
                                 files, hintsUsed, deploys, exploded }>,
          pending: { at, missionId, good }[], events: { at, type, missionId }[] }
```

القواعد (في `rules.js` كثوابت، قابلة للضبط بعد التجربة):

| القاعدة | القيمة |
|---|---|
| البداية / النهاية | 09:00 (540) / 17:00 (1020) |
| الثقة / الرضا عند البداية | 60 / 70، محصوران بين 0 و100 |
| كلفة RUN / ASK / DEPLOY / REVIEW / ROLLBACK | 5 / 15 / 10 / 10 / 5 دقائق. EDIT مجاني |
| ظهور النتيجة | بعد 60 دقيقة، **حتى عند النجاح**، كي لا يكشف التأخير شيئًا |
| نتيجة جيدة | ثقة +8، رضا +8 (حادثة: +10/+10) |
| نتيجة سيئة | ثقة −8، رضا −12 (حادثة: رضا −16)، والمهمة تُفتح من جديد |
| علامة خاطئة في المراجعة | ثقة −2 |
| تراجع | ثقة +4، رضا −4، وتُغلق الحادثة |
| حادثة مفتوحة | رضا −2 كل 30 دقيقة لعبة |
| غير منجزة في 17:00 | ثقة −5 لكل مهمة |

فتح المهام: `pr` تُفتح بعد نشر الأولى، و`incident` بعد تقديم المراجعة. إن لم تبق مهمة مفتوحة وبقيت نتائج منتظرة يقفز الوقت إلى أقربها. ينتهي اليوم عند 17:00 أو عند حسم كل المهام. `END_DAY` يطلق المنتظر أولًا.

`caught` = علامة ضمن ±1 سطر من كل سطر معيب. `outcome` = `good` فقط عند `request-changes` و`caught` و`falseMarks <= 1`.

- [ ] **Step 1:** اختبارات: كل سطر في الجدول؛ `SET_LEVEL` لا يغيّر مهمة مفتوحة؛ النشر السيئ لا يغيّر الثقة قبل 60 دقيقة ثم يغيّرها ويضع `exploded: true`؛ النشر الجيد كذلك لا يظهر قبلها؛ القفز إلى المنتظر؛ END_DAY يطلق المنتظر؛ لا يتجاوز الشريط 0 و100؛ فعل على مهمة مغلقة أو بعد `summary` يعيد الحالة نفسها (`toBe`)؛ اعتماد PR معيب ← `bad`؛ تعليم كل السطور ← `bad`.
- [ ] **Step 2:** `npx vitest run test/world.test.js test/review.test.js` ← FAIL.
- [ ] **Step 3:** نفّذ.
- [ ] **Step 4:** ← PASS.
- [ ] **Step 5:** `git add game && git commit -m "feat(game): world rules and deferred consequences"`

---

### Task 6: المحتوى العربي والشخصيات

**Files:** Create `game/src/content/{characters,stories,copy}.js` · Test `game/test/content.test.js`

**Interfaces — Produces:** `stories[siteId] = { from, subject, body, startSnippet }`؛ `characters = { salma, yassine }`؛ `lineFor({ characterId, situation, world, rng }): string`؛ `copy` لكل نصوص الواجهة.

- الشركة: «كنغر إكسبرس»، توصيل لا يصل دائمًا في الوقت.
- **سلمى**، قائدة الفريق: هادئة، ساخرة بلطف، لا تعطي الحل بل سؤالًا. **ياسين**، الدعم: درامي، يصف العرَض بلغة العميل لا بلغة الكود.
- المواقف: `greet`, `new-ticket`, `hint`, `good-outcome`, `explosion`, `rollback`, `review-false-marks`, `day-end`. لكل منها 3 صيغ على الأقل لكل شخصية تستعمله.
- الذاكرة: بعد `explosion` سابق تتغير صيغة `new-ticket` و`day-end` عند الاثنين.
- القصة تصف العرَض كما يراه العميل ولا تذكر اسم الملف أو الدالة أو النمط.
- `startSnippet` كود قصير في لسان «جرّب» يستورد الوحدة المعنية دون أن يُظهر الخطأ.
- التلميحات الثلاثة: أين تنظر، ثم ماذا تلاحظ، ثم المفهوم. لا كود الحل.

- [ ] **Step 1:** اختبارات: لكل موقع قصة و`startSnippet` يعمل (`done`) على الكود السليم؛ لا تحتوي القصة على اسم ملف الموقع أو `patternId`؛ لا يحتوي أي تلميح على `site.find`؛ لكل موقف 3 صيغ فريدة؛ `lineFor` تختلف مجموعتها بعد انفجار؛ لا قيمة فارغة في `copy`.
- [ ] **Step 2:** `npx vitest run test/content.test.js` ← FAIL.
- [ ] **Step 3:** اكتب المحتوى.
- [ ] **Step 4:** ← PASS.
- [ ] **Step 5:** `git add game && git commit -m "feat(game): Arabic stories and characters"`

---

### Task 7: الحفظ

**Files:** Create `game/src/world/save.js` · Test `game/test/save.test.js`

**Interfaces — Produces:** `saveWorld(storage, world): boolean`؛ `loadWorld(storage): { world: World|null, problem: null|'corrupt'|'unavailable' }`؛ `exportSave(world): string`؛ `importSave(text): World` (يرمي عند عدم الصلاحية). المفتاح `first-week/save`، والاحتياطي `first-week/backup`.

- [ ] **Step 1:** اختبارات: حفظ ثم تحميل متطابق مع `pending` غير فارغ؛ JSON تالف أو `version` غير 1 أو حقول ناقصة ← `corrupt`، والنص الأصلي محفوظ حرفيًا في الاحتياطي؛ `storage` يرمي ← `false` و`unavailable` بلا استثناء؛ تصدير ثم استيراد متطابق؛ استيراد تالف يرمي.
- [ ] **Step 2:** `npx vitest run test/save.test.js` ← FAIL. **Step 3:** نفّذ. **Step 4:** ← PASS.
- [ ] **Step 5:** `git add game && git commit -m "feat(game): safe local save"`

---

### Task 8: مكتب العمل

**Files:** Create `game/src/main.jsx`, `game/src/ui/{App,Desk,StatusBar,Messages,Tickets,CodeEditor,ResultsPanel,TicketPanel,ReviewPanel,IncidentBar,Summary}.jsx`, `game/src/ui/theme.css` · Test `game/e2e/day.spec.js`

**Interfaces — Consumes:** كل ما سبق. **Produces:** `?seed=<نص>` في الرابط يثبّت اليوم (للاختبار وللمجرّبين).

- ثلاثة أعمدة كما في رسم الوثيقة. دون 900px تصبح ألسنة. لا تمرير أفقي عند 375px.
- المحرر LTR، وفيه لسان لكل ملف ولسان «جرّب». Ctrl+Enter يشغّل.
- «شغّل» يعمل على الفحوص الظاهرة أو على «جرّب». «انشر» متاح دائمًا، ويشغّل الظاهرة والخفية معًا دون عرض النتيجة.
- الرسائل لا تُحفظ: تُشتق من `events` بواسطة `lineFor`، وبذرتها `seed` مع رقم الحدث.
- `syntax-error` و`timeout` لا يرسلان `RUN` (بلا كلفة ولا محاولة)، ويمنعان النشر مع الرسالة.
- مراجعة PR: فرق بحزمة `diff`، والنقر على سطر جديد يعلّمه. زران: «اعتمد» و«اطلب تعديلًا».
- الحادثة: «تراجع» أو الإصلاح والنشر، مع عدّاد الرضا الحي.
- الملخص: ما كُسر، وما أُنقذ، ودرس واحد (لأول مهمة انفجرت، وإلا لأول محلولة)، و«أعد اليوم» (البذرة نفسها) و«يوم جديد».
- النجاح والفشل بالنص والأيقونة لا باللون وحده. احترم `prefers-reduced-motion`.
- الحفظ بعد كل فعل. حدث `storage` من تبويب آخر ← شريط: «اللعبة مفتوحة في تبويب آخر» ويتوقف الحفظ هنا. فشل الحفظ ← شريط مع زر تصدير.
- المظهر: متروك للمنفّذ ضمن «شركة واقعية مرحة»، فاتح دافئ وخط Cairo محلي. لا تقلّد منتجًا معروفًا.

- [ ] **Step 1:** اختبارات Playwright ببذرة ثابتة:
  - **المسار الكامل:** خطأ ← تعديل ← تشغيل ← نشر ← PR ← طلب تعديل ← حادثة ← إصلاح ← ملخص. الثقة والرضا أعلى من البداية.
  - **العاقبة:** نشر بلا تعديل ← لا تغيير فوري ← رسالة انفجار لاحقًا، والمهمة مفتوحة.
  - نقر مزدوج سريع على «شغّل» ثم «انشر» ← الوقت تقدم 5 ثم 10 فقط.
  - إعادة تحميل ونتيجة منتظرة ← الكود المعدّل والوقت والمنتظر محفوظة.
  - خطأ نحوي ← رقم السطر ظاهر والوقت لم يتغير.
  - `localStorage` محظور (`addInitScript` يرمي) ← اليوم يُلعب والشريط ظاهر.
  - تبويبان ← شريط التنبيه في الأول.
  - لا طلب شبكة لغير أصل الخادم طوال المسار، ولا خطأ في console.
  - عرض 375px ← `scrollWidth <= clientWidth`.
- [ ] **Step 2:** `npx playwright test e2e/day.spec.js` ← FAIL.
- [ ] **Step 3:** نفّذ.
- [ ] **Step 4:** `npm test && npm run e2e && npm run build` ← كلها ناجحة.
- [ ] **Step 5:** العب اليوم كاملًا يدويًا في المتصفح، والتقط صورة لكل شاشة، وراجع RTL والتباين.
- [ ] **Step 6:** `git add game && git commit -m "feat(game): playable first day"`

---

### Task 9: عُدّة التجربة مع المبتدئين

**Files:** Create `game/README.md`, `docs/playtest/phase-1.md`

- [ ] **Step 1:** `README.md`: التشغيل والبناء والاختبار، وكيف تضاف مهمة، ومعنى بوابة الجودة.
- [ ] **Step 2:** `phase-1.md`: سكربت جلسة 20 دقيقة لـ 5 مبتدئين بلا شرح، وجدول لكل مجرّب: أكمل؟ طلب المزيد دون سؤال؟ أين توقف أو ملّ؟ أين ضحك؟ وبوابة القرار حرفيًا: **4 من 5 أكملوها، و3 طلبوا المزيد من تلقاء أنفسهم**. لا تُجمع أسماء ولا بيانات شخصية.
- [ ] **Step 3:** تحقق من `npm ci && npm run build && npm run preview` من نسخة نظيفة.
- [ ] **Step 4:** `git add game docs && git commit -m "docs(game): readme and playtest kit"`

النشر على GitHub Pages خطوة منفصلة تحتاج موافقة صريحة.
