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
    body: 'المتدرب أضاف إعدادًا جديدًا: كل متجر يختار المبلغ الذي يصبح التوصيل بعده مجانيًا. بعض المتاجر تريد التوصيل مجانيًا دائمًا، بلا أي حد أدنى. الاختبارات كلها خضراء، وهذا بالضبط ما يقلقني.',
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
}
