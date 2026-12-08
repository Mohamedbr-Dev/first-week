// Each story describes what the customer sees, never where the bug lives.
export const stories = {
  'bug-discount': {
    from: 'yassine',
    subject: 'زبونة رأت سعرًا مختلفًا كل مرة!',
    body: 'مدام هدى فتحت صفحة الدفع، رأت 18. حدّثت الصفحة، رأت 16.2. حدّثت مرة ثالثة، رأت 14.58. الآن هي جالسة تحدّث الصفحة وتنتظر أن يصبح كل شيء مجانيًا. كوبونها 10% مرة واحدة فقط!',
    startSnippet: `const { applyDiscount } = require('./discount.js')

const cart = { items: [{ id: 'tea', price: 20, qty: 1 }] }
console.log(applyDiscount(cart, 10))
`,
  },
  'bug-additem': {
    from: 'yassine',
    subject: 'زبون طلب شايًا فوصلته ثلاجة',
    body: 'زبونان يتسوقان في الوقت نفسه. الأول أضاف شايًا، والثاني أضاف ثلاجة. الأول يقسم أن الثلاجة ظهرت عنده وحدها. السائق واقف الآن أمام بيته، ومعه ثلاجة، في الطابق الخامس، بلا مصعد.',
    startSnippet: `const { addItem } = require('./cart.js')

const start = { items: [] }
const cart = addItem(start, { id: 'tea', price: 4, qty: 1 })
console.log(cart)
`,
  },
  'pr-shipping': {
    from: 'salma',
    subject: 'راجع هذا الـ PR من فضلك',
    body: 'المتدرب أضاف setting جديدًا: كل متجر يختار المبلغ الذي يصبح التوصيل بعده مجانيًا. بعض المتاجر تريد التوصيل مجانيًا دائمًا، بلا أي حد أدنى. الـ tests كلها خضراء، وهذا بالضبط ما يقلقني.',
  },
  'pr-setqty': {
    from: 'salma',
    subject: 'مراجعة صغيرة قبل الغداء',
    body: 'المتدرب حسّن تعديل الكميات: إن لم تصل كمية نعتبرها واحدة، وإن أنزل الزبون الكمية حتى النهاية يختفي الصنف من سلته. يقول إنه جرّبها «تقريبًا». أنا لا أحب كلمة تقريبًا.',
  },
  'inc-await': {
    from: 'yassine',
    subject: '🔥 طلبات مجانية للجميع!',
    body: 'البنك يرفض البطاقات، ونحن نقول للناس «تم الدفع، شكرًا!» ونرسل الطلبات. شخص طلب 40 علبة عسل ببطاقة منتهية منذ 2019. الخبر بدأ ينتشر في مجموعات التوفير. افعل شيئًا!',
    startSnippet: `const { placeOrder } = require('./orders.js')

const gateway = { charge: async (total) => 'receipt for ' + total }
const order = await placeOrder({ id: 'o1', total: 12 }, { gateway, ledger: new Set() })
console.log(order)
`,
  },
  'inc-double': {
    from: 'yassine',
    subject: '🔥 الزبائن يدفعون مرتين!',
    body: 'حين تنقطع الشبكة عند الزبون يعيد هاتفه إرسال الطلب نفسه بالرقم نفسه. منذ تحديث الصباح صرنا نأخذ ثمنه مرة أخرى. رجل دفع ثمن خبزة واحدة أربع مرات ويسأل إن كانت من ذهب.',
    startSnippet: `const { placeOrder } = require('./orders.js')

const gateway = { charge: async (total) => { console.log('charged', total); return 'ok' } }
const ledger = new Set()
console.log(await placeOrder({ id: 'o1', total: 12 }, { gateway, ledger }))
`,
  },
  'bug-last-unit': {
    from: 'yassine',
    subject: 'آخر علبتي زعتر لا تُباعان',
    body: 'المخزون يقول عندنا علبتا زعتر. زبونة تطلب العلبتين فيقول الموقع «غير متوفر». تطلب واحدة فتنجح. تطلب الثانية فيقول «غير متوفر». هي الآن مقتنعة أن الزعتر يختبئ منها.',
    startSnippet: `const { reserve } = require('./stock.js')

console.log(reserve({ zaatar: 2 }, 'zaatar', 1))
`,
  },
  'bug-reserve-all': {
    from: 'yassine',
    subject: 'دفع ثمن خبز لم يصل',
    body: 'زبون طلب خبزًا وشايًا. الشاي نفد، ومع ذلك قبلنا الطلب كاملًا وأخذنا ثمنه. وصله الخبز وحده، ومعه فاتورة فيها الشاي. يسأل إن كان الشاي «اشتراكًا شهريًا».',
    startSnippet: `const { reserveAll } = require('./checkout.js')

const stock = { bread: 5, tea: 3 }
console.log(reserveAll(stock, { items: [{ id: 'bread', qty: 1 }, { id: 'tea', qty: 2 }] }))
`,
  },
  'bug-clear-early': {
    from: 'yassine',
    subject: 'رُفضت بطاقتها فاختفت سلتها',
    body: 'سيدة جمعت 23 صنفًا في سلتها خلال ساعة. البطاقة رُفضت، فجرّبت بطاقة أخرى، فوجدت السلة فارغة. تقول إنها لن تعيد جمعها، وإنها تعرف أين نسكن.',
    startSnippet: `const { addToCart, cartFor, checkout } = require('./sessions.js')

const customer = { id: 'c1', type: 'member' }
addToCart(customer, { id: 'tea', price: 4, qty: 1 })
console.log(await checkout(customer, async () => 'receipt'))
console.log(cartFor(customer))
`,
  },
  'pr-service-fee': {
    from: 'salma',
    subject: 'PR: رسوم خدمة صغيرة',
    body: 'الإدارة تريد رسوم خدمة يكتبها المدير في صفحة الإعدادات. المتدرب أضافها في دقيقتين وقال «سهلة». حين يقول أحد «سهلة» أراجع مرتين.',
  },
  'pr-quote-cache': {
    from: 'salma',
    subject: 'PR: تسريع أسعار التوصيل',
    body: 'حساب سعر التوصيل بطيء، فالمتدرب أضاف cache يحفظ كل سعر حسبناه. الصفحة صارت أسرع بكثير. السرعة جميلة، بشرط أن يكون الرقم صحيحًا.',
  },
  'pr-ledger-early': {
    from: 'salma',
    subject: 'PR: حماية من الدفع المزدوج',
    body: 'المتدرب أضاف حماية من الدفع المزدوج: ledger يحفظ الطلبات المدفوعة. وكي لا تمر ضغطة ثانية على «ادفع» أثناء انتظار البنك، يسجّل الطلب فيه أبكر ما يمكن. فكرة ذكية. الأفكار الذكية تحتاج مراجعة أطول.',
  },
  'inc-retry-count': {
    from: 'yassine',
    subject: '🔥 الدفع يفشل عند أي انقطاع!',
    body: 'منذ تحديث الصباح، أي انقطاع صغير في الشبكة يجعل الدفع يفشل فورًا. الناس في المترو يحاولون الدفع بين محطتين ويستسلمون. المبيعات نزلت بقدر ما نزل مزاجي.',
    startSnippet: `const { placeOrder } = require('./orders.js')

const gateway = { charge: async (total) => 'receipt for ' + total }
console.log(await placeOrder({ id: 'o1', total: 12 }, { gateway, ledger: new Set() }))
`,
  },
  'inc-quote-text': {
    from: 'yassine',
    subject: '🔥 توصيل علبة شاي بـ 46!',
    body: 'سعر توصيل طرد بكيلوغرامين صار 46 بدل 10. زبون يسأل إن كنا نوصّل بالطائرة الخاصة. آخر يطلب صورة السائق ليتأكد أنه ليس نجمًا مشهورًا.',
    startSnippet: `const { deliveryQuote } = require('./quotes.js')

console.log(deliveryQuote('tunis', 2))
`,
  },
  'inc-retry-swallow': {
    from: 'yassine',
    subject: '🔥 طلبات «مدفوعة» بلا أي إيصال',
    body: 'البنك متوقف منذ نصف ساعة، ونحن نقبل الطلبات ونقول «تم الدفع». لا إيصال واحد. المحاسب يبكي بهدوء أمام جدول بلا أرقام.',
    startSnippet: `const { placeOrder } = require('./orders.js')

const gateway = { charge: async (total) => 'receipt for ' + total }
console.log(await placeOrder({ id: 'o2', total: 30 }, { gateway, ledger: new Set() }))
`,
  },
  'inc-shared-cart': {
    from: 'yassine',
    subject: '🔥 الزبائن يرون سلال بعضهم!',
    body: 'زائرة بلا حساب فتحت سلتها فوجدت فيها حفاضات، وسمكًا، وكتابًا عن الطلاق. لم تضف شيئًا منها. ثلاثة زوار آخرون يرون السلة نفسها، ويضيفون إليها. صارت السلة مشروعًا جماعيًا.',
    startSnippet: `const { addToCart, cartFor } = require('./sessions.js')

const customer = { id: 'c1', type: 'guest' }
addToCart(customer, { id: 'fish', price: 9, qty: 1 })
console.log(cartFor(customer))
`,
  },
}
