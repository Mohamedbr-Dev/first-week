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
]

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
]
