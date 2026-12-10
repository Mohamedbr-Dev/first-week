// Each story describes what the customer sees, never where the bug lives.
import { localized } from './locale.js'

const storiesAr = {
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
  // Features say everything that matters. Vague requests leave out the one thing that matters.
  'feat-bulk': {
    from: 'yassine',
    subject: 'عرض جديد: اشترِ 3 ووفّر',
    body: 'من اليوم، كل صنف يشتري منه الزبون 3 قطع أو أكثر ينزل سعره 10%. القطعتان لا تكفيان، والثالثة تكفي. ولا تلمسوا السلة التي أرسلتها صفحة المتجر، فهي تعرضها بالأسعار الأصلية بجانب الجديدة.',
    startSnippet: `const { bulkDiscount } = require('./discount.js')

const cart = { items: [{ id: 'tea', price: 10, qty: 1 }] }
console.log(bulkDiscount(cart))
`,
  },
  'feat-minimum': {
    from: 'salma',
    subject: 'لا مزيد من طلبات علكة واحدة',
    body: 'السائق قطع المدينة كلها ليوصل علكة بنصف دينار. من اليوم الحد الأدنى للطلب 5 دنانير: الطلب بـ 5 بالضبط مقبول، وما تحته يُرفض بخطأ below minimum. والمهم: الرفض قبل أن نحصّل أي مليم، لا بعده.',
    startSnippet: `const { placeOrder } = require('./orders.js')

const gateway = { charge: async (total) => 'receipt for ' + total }
console.log(await placeOrder({ id: 'o7', total: 30 }, { gateway, ledger: new Set() }))
`,
  },
  'feat-price-text': {
    from: 'yassine',
    subject: 'الإيصال يقول «12.5» فقط',
    body: 'زبون سألنا: 12.5 ماذا؟ دينار؟ موز؟ نريد السعر على الإيصال بخانتين دائمًا ثم TND، مثل 12.50 TND و3.00 TND. والتقريب نفسه الذي نستعمله في الحساب، وإلا اختلف الإيصال عن المبلغ المدفوع بمليم، والمحاسب يرى المليم من بعيد.',
    startSnippet: `const { round2 } = require('./money.js')

// The receipt wants 12.5 printed as '12.50 TND'.
console.log(round2(12.499))
`,
  },
  'vague-loyal': {
    from: 'yassine',
    subject: 'كافئوا زبائننا الأوفياء',
    body: 'الإدارة تريد خصم 10% للزبائن الأوفياء. لا أعرف أكثر من هذا، الاجتماع كان طويلًا وكان فيه حلوى.',
    startSnippet: `const { loyaltyDiscount } = require('./discount.js')

const cart = { items: [{ id: 'tea', price: 20, qty: 1 }] }
console.log(loyaltyDiscount(cart, { id: 'c1', orders: 0 }))
`,
    questions: [
      { text: 'من هو الزبون الوفي بالضبط؟', answer: 'من طلب منا 5 مرات أو أكثر قبل هذا الطلب. الرابعة لا تكفي، والخامسة تكفي. أنا أعدّ.', key: true },
      { text: 'هل يظهر الخصم بلون ذهبي؟', answer: 'ذهبي؟ نحن متجر شاي لا بنك. ضع أي لون، المهم أن يعمل.' },
      { text: 'هل نرسل له بطاقة شكر؟', answer: 'فكرة جميلة. سأكتبها بخطي يوم لا يكون عندي 40 بلاغًا.' },
    ],
  },
  'vague-low-stock': {
    from: 'salma',
    subject: 'نبّهونا قبل أن ينفد شيء',
    body: 'عم صالح في المخزن يريد قائمة بالأصناف القريبة من النفاد كي يطلب منها مبكرًا. قال «قريبة» ومشى قبل أن أسأله.',
    startSnippet: `const { lowStock } = require('./stock.js')

console.log(lowStock({ tea: 20 }))
`,
    questions: [
      { text: 'متى نعتبر الصنف قريبًا من النفاد؟', answer: 'حين يبقى منه 3 قطع أو أقل. أما الذي وصل إلى صفر فقد نفد فعلًا، وله قائمة أخرى عند المخزن، لا تخلطوه بهذه.', key: true },
      { text: 'هل نرسل التنبيه بالبريد أم بالهاتف؟', answer: 'لا هذا ولا ذاك. القائمة تظهر في لوحة المخزن، وعم صالح يقرؤها مع قهوة الصباح.' },
      { text: 'هل الشاي الأخضر صنف مستقل؟', answer: 'نعم، وله معجبون متعصبون. لكن هذا لا يغيّر شيئًا في طلبك.' },
    ],
  },
  'vague-cancel': {
    from: 'yassine',
    subject: 'الزبائن يريدون إلغاء طلباتهم',
    body: 'كل يوم يتصل أحدهم ليلغي طلبه، وليس عندنا زر لذلك. اجعلوا الإلغاء ممكنًا. شكرًا. هذا كل ما عندي.',
    startSnippet: `const { canCancel } = require('./orders.js')

console.log(canCancel({ id: 'o9', status: 'delivered' }))
`,
    questions: [
      { text: 'حتى متى يمكن للزبون أن يلغي؟', answer: 'ما دام الطلب لم يخرج مع السائق. حين يصبح shipped أو delivered فقد فات الأوان، لا نوقف السائق في منتصف الطريق.', key: true },
      { text: 'هل نعيد المال نقدًا؟', answer: 'المال يعود وحده عبر البنك. لا تقلق، لن تحمل ظرفًا إلى أحد.' },
      { text: 'لماذا يلغي الناس طلبات الشاي أصلًا؟', answer: 'أحدهم قال إن عنده شايًا في البيت أصلًا. لا أحكم على أحد.' },
    ],
  },
}

// English text only; the code snippets and senders come from the Arabic entries.
const textEn = {
  'bug-discount': {
    subject: 'A customer sees a different price every time!',
    body: 'Mrs Houda opened the checkout page and saw 18. She refreshed and saw 16.2. A third refresh: 14.58. Now she is sitting there refreshing, waiting for everything to become free. Her coupon is 10%, once only!',
  },
  'bug-additem': {
    subject: 'Customer ordered tea and got a fridge',
    body: 'Two customers shopping at the same time. The first added tea, the second added a fridge. The first swears the fridge appeared in his cart on its own. The driver is now outside his building with a fridge, fifth floor, no lift.',
  },
  'pr-shipping': {
    subject: 'Please review this PR',
    body: "The intern added a new setting: each shop picks the amount above which delivery becomes free. Some shops want delivery always free, with no minimum at all. The tests are all green, and that's exactly what worries me.",
  },
  'pr-setqty': {
    subject: 'A small review before lunch',
    body: 'The intern improved quantity changes: if no quantity arrives we treat it as one, and if the customer lowers the quantity all the way the item leaves the cart. He says he tested it "more or less". I don\'t like "more or less".',
  },
  'inc-await': {
    subject: '🔥 Free orders for everyone!',
    body: 'The bank is declining cards, and we are telling people "Paid, thank you!" and shipping the orders. Someone ordered 40 jars of honey with a card that expired in 2019. The news is spreading in bargain-hunting groups. Do something!',
  },
  'inc-double': {
    subject: '🔥 Customers are paying twice!',
    body: "When a customer's connection drops, their phone resends the same order with the same number. Since this morning's update we charge it again. A man paid for one loaf of bread four times and is asking if it's made of gold.",
  },
  'bug-last-unit': {
    subject: "The last two jars of thyme won't sell",
    body: 'Stock says we have two jars of thyme. A customer orders both and the site says "out of stock". She orders one and it works. She orders the second and it says "out of stock". She is now convinced the thyme is hiding from her.',
  },
  'bug-reserve-all': {
    subject: 'Paid for bread that never came',
    body: 'A customer ordered bread and tea. The tea was sold out, yet we accepted the whole order and charged for it. He received the bread alone, with an invoice that includes the tea. He asks whether the tea is a "monthly subscription".',
  },
  'bug-clear-early': {
    subject: 'Her card was declined and her cart vanished',
    body: 'A lady spent an hour putting 23 items in her cart. The card was declined, so she tried another one, and found the cart empty. She says she will not fill it again, and that she knows where we live.',
  },
  'pr-service-fee': {
    subject: 'PR: a small service fee',
    body: 'Management wants a service fee that the manager types on the settings page. The intern added it in two minutes and said "easy". When someone says "easy", I review twice.',
  },
  'pr-quote-cache': {
    subject: 'PR: faster delivery quotes',
    body: 'Working out a delivery price is slow, so the intern added a cache that keeps every price we have computed. The page got much faster. Speed is nice, as long as the number is right.',
  },
  'pr-ledger-early': {
    subject: 'PR: protection against double payment',
    body: 'The intern added protection against double payment: a ledger that keeps paid orders. So that a second tap on "Pay" can\'t slip through while we wait for the bank, it records the order as early as possible. Clever idea. Clever ideas need longer reviews.',
  },
  'inc-retry-count': {
    subject: '🔥 Payment fails on any network drop!',
    body: "Since this morning's update, any small network drop makes payment fail immediately. People on the metro try to pay between two stations and give up. Sales dropped as much as my mood.",
  },
  'inc-quote-text': {
    subject: '🔥 Delivering a box of tea for 46!',
    body: 'Delivering a 2 kg parcel now costs 46 instead of 10. One customer asks if we deliver by private jet. Another wants a photo of the driver to check he isn\'t a celebrity.',
  },
  'inc-retry-swallow': {
    subject: '🔥 "Paid" orders without a single receipt',
    body: 'The bank has been down for half an hour, and we keep accepting orders and saying "Paid". Not one receipt. The accountant is quietly crying in front of a spreadsheet with no numbers.',
  },
  'inc-shared-cart': {
    subject: "🔥 Customers can see each other's carts!",
    body: 'A visitor without an account opened her cart and found nappies, fish and a book about divorce. She added none of them. Three other visitors see the same cart, and keep adding to it. The cart has become a group project.',
  },
  'feat-bulk': {
    subject: 'New offer: buy 3 and save',
    body: "From today, any item a customer buys 3 or more of gets 10% off. Two pieces aren't enough, the third one is. And don't touch the cart the shop page sent you: it shows it with the original prices next to the new ones.",
  },
  'feat-minimum': {
    subject: 'No more single-chewing-gum orders',
    body: 'The driver crossed the whole city to deliver half a dinar of chewing gum. From today the minimum order is 5 dinars: an order of exactly 5 is accepted, anything below is rejected with a below minimum error. And it matters: reject before we charge a single millime, not after.',
  },
  'feat-price-text': {
    subject: 'The receipt just says "12.5"',
    body: 'A customer asked us: 12.5 what? Dinars? Bananas? We want the price on the receipt always with two decimals followed by TND, like 12.50 TND and 3.00 TND. And the same rounding we use in the maths, or the receipt will differ from the amount paid by a millime, and the accountant spots a millime from far away.',
  },
  'vague-loyal': {
    subject: 'Reward our loyal customers',
    body: "Management wants 10% off for loyal customers. That's all I know; the meeting was long and there were sweets.",
    questions: [
      { text: 'Who exactly counts as a loyal customer?', answer: 'Anyone who ordered from us 5 times or more before this order. Four is not enough, five is. I count.', key: true },
      { text: 'Should the discount show in gold?', answer: "Gold? We're a tea shop, not a bank. Any colour, as long as it works." },
      { text: 'Do we send them a thank-you card?', answer: "Lovely idea. I'll handwrite it on a day when I don't have 40 complaints." },
    ],
  },
  'vague-low-stock': {
    subject: 'Warn us before something runs out',
    body: 'Uncle Saleh in the warehouse wants a list of items that are close to running out so he can reorder early. He said "close" and walked off before I could ask.',
    questions: [
      { text: 'When is an item close to running out?', answer: 'When 3 pieces or fewer are left. One that reached zero is already out of stock and has its own list in the warehouse; don\'t mix it into this one.', key: true },
      { text: 'Do we send the alert by email or by phone?', answer: 'Neither. The list shows on the warehouse dashboard, and Uncle Saleh reads it with his morning coffee.' },
      { text: 'Is green tea a separate item?', answer: "Yes, and it has fanatical fans. But that changes nothing about your task." },
    ],
  },
  'vague-cancel': {
    subject: 'Customers want to cancel their orders',
    body: "Every day someone calls to cancel an order, and we have no button for it. Make cancelling possible. Thanks. That's all I have.",
    questions: [
      { text: 'Until when can a customer cancel?', answer: "As long as the order hasn't left with the driver. Once it is shipped or delivered it's too late; we don't stop the driver halfway.", key: true },
      { text: 'Do we refund in cash?', answer: "The money goes back through the bank by itself. Don't worry, you won't carry an envelope to anyone." },
      { text: 'Why do people cancel tea orders anyway?', answer: 'Someone said they already had tea at home. I judge no one.' },
    ],
  },
}

const storiesEn = Object.fromEntries(Object.entries(storiesAr).map(([id, story]) => [id, { ...story, ...textEn[id] }]))

export const stories = localized({ ar: storiesAr, en: storiesEn })
