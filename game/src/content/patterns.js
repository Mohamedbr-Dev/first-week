// A pattern is a kind of human mistake. A site is one place in the project where
// that mistake can be planted. Every site must pass the quality gate.

export const patterns = [
  {
    id: 'shared-mutation',
    lesson:
      'الـ function التي تغيّر ما استلمته تفسد عمل من يستعمله بعدها. أرجع نسخة جديدة واترك الأصل كما هو.',
    hints: [
      'قبل أن تمنع التكرار، اسأل: من يملك السلة التي دخلت إلى الـ function؟ وهل بقيت كما كانت بعد الخصم؟',
      'جرّب استدعاء الـ function مرتين على السلة نفسها، واطبع السلة بعد كل مرة.',
      'في JavaScript الـ `array` والـ `object` يُمرَّران `by reference`، فأي تغيير داخل الـ function يراه الجميع.',
    ],
  },
  {
    id: 'zero-as-empty',
    lesson: 'الصفر قيمة حقيقية وليس فراغًا. اسأل دائمًا: ماذا يحدث لو كانت القيمة 0؟',
    hints: [
      'اقرأ كل سطر جديد واسأل: ما أغرب قيمة مسموحة يمكن أن تصل إلى هنا؟',
      'ابحث عن مكان يختار قيمة `default`. متى بالضبط يختارها؟',
      'بعض القيم `falsy` رغم أنها صحيحة تمامًا، مثل 0. تذكّر الفرق بين «لا شيء» و«صفر».',
    ],
  },
  {
    id: 'missing-await',
    lesson: 'ما لا تنتظره لا تعرف نتيجته. الـ `Promise` الذي لم تنتظره قد يفشل بعد أن تعلن النجاح.',
    hints: [
      'متى يقرر الكود أن الطلب صار مدفوعًا: قبل رد البنك أم بعده؟',
      'في «جرّب»، استعمل gateway ترفض الدفع دائمًا، وانظر ماذا يرجع الطلب وماذا يظهر في الـ log.',
      'الـ function الـ `async` ترجع `Promise` فورًا. الخطأ داخلها لا يصل إليك إلا إذا انتظرتها.',
    ],
  },
  {
    id: 'double-run',
    lesson: 'أي عملية مالية قد تُرسل مرتين. اجعلها `idempotent`: تحقق أولًا ثم نفّذ.',
    hints: [
      'ماذا يحدث لو وصل الـ request نفسه، بالـ id نفسه، مرة ثانية؟',
      'الـ ledger يُكتب فيه بعد كل تحصيل. من الذي يقرأ منه؟',
      'العملية الـ `idempotent` تسأل «هل فعلت هذا من قبل؟» قبل أن تفعل.',
    ],
  },
  {
    id: 'off-by-one',
    lesson: 'الحدود هي حيث تختبئ الأخطاء. اسأل دائمًا: ماذا يحدث عند الحد نفسه، لا قبله ولا بعده؟',
    hints: [
      'جرّب الحالة على الحد بالضبط: آخر قطعة، أو آخر محاولة.',
      'اقرأ كل مقارنة في الملف، وقل بصوت عالٍ: هل الحد نفسه داخل أم خارج؟',
      'الفرق بين < و <= حرف واحد، ونتيجته زبون غاضب.',
    ],
  },
  {
    id: 'text-plus-number',
    lesson: 'ما يصل من form أو من الإعدادات قد يكون نصًا. حوّله إلى رقم قبل أن تجمع، وإلا ألصقته بدل أن تجمعه.',
    hints: [
      'جرّب بالقيمة كما تصل فعلًا من الصفحة، لا كما تتمنى أن تصل.',
      'اطبع النتيجة الغريبة. هل تشبه رقمين ملتصقين؟',
      'علامة + بين `string` و`number` تلصق ولا تجمع: «2» و0.5 تصبحان «20.5».',
    ],
  },
  {
    id: 'swallowed-error',
    lesson: 'الخطأ الذي تخفيه لا يختفي، بل يظهر لاحقًا في مكان أسوأ. إن لم تعرف ماذا تفعل به، اتركه يصعد.',
    hints: [
      'ماذا يحدث حين يفشل كل شيء؟ جرّب الحالة التي لا تنجح أبدًا.',
      'ابحث عن مكان يتوقف فيه الخطأ. ماذا يحدث له بعد ذلك؟',
      'الـ `catch` الذي يطبع الخطأ، أو الذي يرجع شيئًا عاديًا، يجعل من فوقه يظن أن كل شيء نجح.',
    ],
  },
  {
    id: 'cache-key',
    lesson: 'مفتاح الـ `cache` يجب أن يحمل كل ما يغيّر النتيجة. إن نقص شيء منه، أخذ زبون نتيجة زبون آخر.',
    hints: [
      'جرّب طلبين مختلفين قليلًا، واحدًا بعد الآخر. هل أخذ الثاني نتيجة الأول؟',
      'انظر إلى المفتاح الذي يُحفظ به كل شيء. ما الذي يغيّر النتيجة ولا يظهر فيه؟',
      'الـ `cache` يجيب عن سؤال واحد: «هل رأيت هذا من قبل؟». إن كان المفتاح ناقصًا، أجاب نعم وهو مخطئ.',
    ],
  },
  {
    id: 'state-before-success',
    lesson: 'لا تسجّل أن شيئًا تمّ قبل أن يتم فعلًا. إن فشلت العملية بعدها، بقي السجل يقول غير الحقيقة.',
    hints: [
      'جرّب الحالة التي يفشل فيها الدفع، ثم حاول مرة أخرى.',
      'رتّب الأسطر في رأسك: ماذا يُسجَّل، ومتى، وماذا لو توقف كل شيء بينهما؟',
      'السجل الذي يُكتب قبل النجاح يصدّق نفسه: «دفعتُ»، والبنك لم يأخذ شيئًا.',
    ],
  },
  {
    id: 'whole-request',
    lesson: 'الميزة الصغيرة كلها في التفاصيل: الحد نفسه، وما يجب ألا يتغير. اقرأ الطلب كاملًا قبل أن تكتب سطرًا.',
    hints: [
      'اقرأ الطلب كلمة كلمة، وضع خطًا تحت كل رقم وكل «أو أكثر» و«أقل من».',
      'جرّب الـ function في «جرّب» على الحد نفسه: القيمة المذكورة في الطلب بالضبط.',
      'الطلب يقول أيضًا ما يجب ألا يحدث. هل تأكدت أنه لا يحدث؟',
    ],
  },
  {
    id: 'ask-first',
    lesson: 'الطلب الغامض لا يُحل بالتخمين. سؤال صحيح قبل الكود يوفّر يومًا كاملًا بعده.',
    hints: [
      'الطلب ناقص عمدًا. قبل أن تكتب، اسأل صاحبه عن الشرط: متى بالضبط؟',
      'من بين الأسئلة، أيها يغيّر الكود لو تغيّر جوابه؟ هذا هو السؤال المفيد.',
      'إن كتبت دون أن تسأل فأنت تخمّن الشرط، والزبون لن يخمّن معك.',
    ],
  },
]

const checkoutBefore = `const { subtotal } = require('./cart.js')
const { round2 } = require('./money.js')
const { shippingFee } = require('./shipping.js')
const { reserve } = require('./stock.js')

function orderTotal(cart) {
  const sum = subtotal(cart)
  return round2(sum + shippingFee(sum))
}

// Reserves every item of the cart, or throws and reserves nothing.
function reserveAll(stock, cart) {
  let left = stock
  for (const item of cart.items) {
    left = reserve(left, item.id, item.qty)
  }
  return left
}

module.exports = { orderTotal, reserveAll }
`

const quotesBefore = `const { round2 } = require('./money.js')

const PACKAGING_KG = 0.5

// city is 'tunis' or 'remote'. kilos may arrive as text from the order form.
function deliveryQuote(city, kilos) {
  const weight = Number(kilos) + PACKAGING_KG
  return { city, price: round2(5 + weight * 2 + (city === 'remote' ? 10 : 0)) }
}

module.exports = { deliveryQuote }
`

const paymentBefore = `const { withRetry } = require('./retry.js')

async function chargeOnce(order, gateway) {
  const receipt = await withRetry(() => gateway.charge(order.total), 2)
  return { orderId: order.id, receipt }
}

module.exports = { chargeOnce }
`

const shippingBefore = `const STANDARD_FEE = 7

function shippingFee(subtotal) {
  if (subtotal >= 50) {
    return 0
  }
  return STANDARD_FEE
}

module.exports = { shippingFee }
`

const cartBefore = `const { round2 } = require('./money.js')

// A cart is { items: [{ id, name, price, qty }] }.

function setQty(cart, id, qty) {
  return {
    ...cart,
    items: cart.items.map((item) => (item.id === id ? { ...item, qty } : item)),
  }
}

function addItem(cart, item) {
  const existing = cart.items.find((other) => other.id === item.id)
  if (existing) {
    return setQty(cart, item.id, existing.qty + item.qty)
  }
  return { ...cart, items: [...cart.items, { ...item }] }
}

function subtotal(cart) {
  let sum = 0
  for (const item of cart.items) {
    sum += item.price * item.qty
  }
  return round2(sum)
}

module.exports = { addItem, setQty, subtotal }
`

export const sites = [
  {
    id: 'bug-discount',
    kind: 'bug',
    difficulty: 1,
    patternId: 'shared-mutation',
    file: 'discount.js',
    find: `const items = cart.items.map((item) => ({ ...item, price: round2(item.price * factor) }))
  return { ...cart, items }
`,
    replace: `for (const item of cart.items) {
    item.price = round2(item.price * factor)
  }
  return cart
`,
    symptomCheckId: 'discount-original-untouched',
    expectVisible: 'pass',
  },
  {
    id: 'bug-additem',
    kind: 'bug',
    difficulty: 1,
    patternId: 'shared-mutation',
    file: 'cart.js',
    find: 'return { ...cart, items: [...cart.items, { ...item }] }',
    replace: `cart.items.push({ ...item })
  return cart`,
    symptomCheckId: 'add-original-untouched',
    expectVisible: 'pass',
  },
  {
    id: 'pr-shipping',
    kind: 'pr',
    difficulty: 1,
    patternId: 'zero-as-empty',
    file: 'shipping.js',
    find: 'settings.freeFrom ?? DEFAULT_FREE_FROM',
    replace: 'settings.freeFrom || DEFAULT_FREE_FROM',
    symptomCheckId: 'free-from-zero',
    expectVisible: 'pass',
    prBefore: shippingBefore,
  },
  {
    id: 'pr-setqty',
    kind: 'pr',
    difficulty: 2,
    patternId: 'zero-as-empty',
    file: 'cart.js',
    find: 'const next = qty ?? 1',
    replace: 'const next = qty || 1',
    symptomCheckId: 'qty-zero-removes',
    expectVisible: 'pass',
    prBefore: cartBefore,
  },
  {
    id: 'inc-await',
    kind: 'incident',
    difficulty: 1,
    patternId: 'missing-await',
    file: 'orders.js',
    find: '  await chargeOnce(',
    replace: '  chargeOnce(',
    symptomCheckId: 'declined-not-paid',
    expectVisible: 'pass',
  },
  {
    id: 'inc-double',
    kind: 'incident',
    difficulty: 2,
    patternId: 'double-run',
    file: 'payment.js',
    find: `  if (ledger.has(order.id)) {
    return { orderId: order.id, repeated: true }
  }
`,
    replace: '',
    symptomCheckId: 'no-double-charge',
    expectVisible: 'pass',
  },
  // From here on the sites appear from Tuesday, so a Monday link stays as it was in phase 1.
  {
    id: 'bug-last-unit',
    kind: 'bug',
    difficulty: 1,
    earliestDay: 2,
    patternId: 'off-by-one',
    file: 'stock.js',
    find: 'if (available < qty) {',
    replace: 'if (available <= qty) {',
    symptomCheckId: 'last-unit',
    expectVisible: 'pass',
  },
  {
    id: 'bug-reserve-all',
    kind: 'bug',
    difficulty: 2,
    earliestDay: 2,
    patternId: 'swallowed-error',
    file: 'checkout.js',
    find: `    left = reserve(left, item.id, item.qty)
`,
    replace: `    try {
      left = reserve(left, item.id, item.qty)
    } catch (error) {
      console.log('skipped', item.id, error.message)
    }
`,
    symptomCheckId: 'reserve-all-out-of-stock',
    expectVisible: 'pass',
  },
  {
    id: 'bug-clear-early',
    kind: 'bug',
    difficulty: 2,
    earliestDay: 2,
    patternId: 'state-before-success',
    file: 'sessions.js',
    find: `  const receipt = await pay(cart)
  carts.set(keyOf(customer), { ...cart, items: [] })
`,
    replace: `  carts.set(keyOf(customer), { ...cart, items: [] })
  const receipt = await pay(cart)
`,
    symptomCheckId: 'cart-kept-on-decline',
    expectVisible: 'pass',
  },
  {
    id: 'pr-service-fee',
    kind: 'pr',
    difficulty: 1,
    earliestDay: 2,
    patternId: 'text-plus-number',
    file: 'checkout.js',
    find: 'const service = Number(settings.serviceFee ?? 0)',
    replace: 'const service = settings.serviceFee ?? 0',
    symptomCheckId: 'service-fee-text',
    expectVisible: 'pass',
    prBefore: checkoutBefore,
  },
  {
    id: 'pr-quote-cache',
    kind: 'pr',
    difficulty: 2,
    earliestDay: 2,
    patternId: 'cache-key',
    file: 'quotes.js',
    find: 'const key = `${city}:${kilos}`',
    replace: 'const key = city',
    symptomCheckId: 'quote-per-weight',
    expectVisible: 'pass',
    prBefore: quotesBefore,
  },
  {
    id: 'pr-ledger-early',
    kind: 'pr',
    difficulty: 2,
    earliestDay: 2,
    patternId: 'state-before-success',
    file: 'payment.js',
    find: `  const receipt = await withRetry(() => gateway.charge(order.total), 2)
  ledger.add(order.id)
`,
    replace: `  ledger.add(order.id)
  const receipt = await withRetry(() => gateway.charge(order.total), 2)
`,
    symptomCheckId: 'failed-charge-retry',
    expectVisible: 'pass',
    prBefore: paymentBefore,
  },
  {
    id: 'inc-retry-count',
    kind: 'incident',
    difficulty: 2,
    earliestDay: 2,
    patternId: 'off-by-one',
    file: 'retry.js',
    find: 'attempt <= times',
    replace: 'attempt < times',
    symptomCheckId: 'charge-retries',
    expectVisible: 'pass',
  },
  {
    id: 'inc-quote-text',
    kind: 'incident',
    difficulty: 1,
    earliestDay: 2,
    patternId: 'text-plus-number',
    file: 'quotes.js',
    find: 'const weight = Number(kilos) + PACKAGING_KG',
    replace: 'const weight = kilos + PACKAGING_KG',
    symptomCheckId: 'quote-from-form',
    expectVisible: 'pass',
  },
  {
    id: 'inc-retry-swallow',
    kind: 'incident',
    difficulty: 2,
    earliestDay: 2,
    patternId: 'swallowed-error',
    file: 'retry.js',
    find: `  throw lastError
`,
    replace: `  console.log('all attempts failed', lastError)
  return undefined
`,
    symptomCheckId: 'declined-not-paid',
    expectVisible: 'pass',
  },
  {
    id: 'inc-shared-cart',
    kind: 'incident',
    difficulty: 1,
    earliestDay: 2,
    patternId: 'cache-key',
    file: 'sessions.js',
    find: 'const keyOf = (customer) => customer.id',
    replace: 'const keyOf = (customer) => customer.type',
    symptomCheckId: 'own-cart',
    expectVisible: 'pass',
  },
  // From here on the sites appear from Wednesday, as the fourth mission of the day.
  {
    id: 'feat-bulk',
    kind: 'feature',
    difficulty: 1,
    earliestDay: 3,
    patternId: 'whole-request',
    file: 'discount.js',
    find: `  const items = cart.items.map((item) => (item.qty >= 3 ? { ...item, price: round2(item.price * 0.9) } : item))
  return { ...cart, items }
`,
    replace: `  // Not written yet.
  return cart
`,
    symptomCheckId: 'bulk-edges',
    expectVisible: 'fail',
  },
  {
    id: 'feat-minimum',
    kind: 'feature',
    difficulty: 2,
    earliestDay: 3,
    patternId: 'whole-request',
    file: 'orders.js',
    find: `  if (order.total < MIN_ORDER) {
    throw new Error('below minimum')
  }
`,
    replace: '',
    symptomCheckId: 'minimum-edges',
    expectVisible: 'fail',
  },
  {
    id: 'feat-price-text',
    kind: 'feature',
    difficulty: 1,
    earliestDay: 3,
    patternId: 'whole-request',
    file: 'money.js',
    find: '  return `${round2(n).toFixed(2)} TND`',
    replace: '  return String(n)',
    symptomCheckId: 'price-text-edges',
    expectVisible: 'fail',
  },
  {
    id: 'vague-loyal',
    kind: 'vague',
    difficulty: 1,
    earliestDay: 3,
    patternId: 'ask-first',
    file: 'discount.js',
    find: `  if (customer.orders < 5) {
    return cart
  }
  return applyDiscount(cart, 10)
`,
    replace: `  // Not written yet.
  return cart
`,
    symptomCheckId: 'loyal-from-five',
    expectVisible: 'fail',
  },
  {
    id: 'vague-low-stock',
    kind: 'vague',
    difficulty: 2,
    earliestDay: 3,
    patternId: 'ask-first',
    file: 'stock.js',
    find: '  return Object.keys(stock).filter((id) => stock[id] > 0 && stock[id] <= 3)',
    replace: '  return []',
    symptomCheckId: 'low-stock-edges',
    expectVisible: 'fail',
  },
  {
    id: 'vague-cancel',
    kind: 'vague',
    difficulty: 1,
    earliestDay: 3,
    patternId: 'ask-first',
    file: 'orders.js',
    find: "  return order.status === 'paid'",
    replace: '  return false',
    symptomCheckId: 'cancel-too-late',
    expectVisible: 'fail',
  },
]
