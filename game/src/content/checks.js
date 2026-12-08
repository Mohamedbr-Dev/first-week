// Visible checks cover the happy path only: the team's suite is incomplete on purpose.
export const visibleChecks = [
  {
    id: 'round',
    name: 'التقريب لخانتين',
    source: `assert.equal(require('./money.js').round2(10.126), 10.13)`,
  },
  {
    id: 'subtotal',
    name: 'مجموع السلة',
    source: `const { addItem, subtotal } = require('./cart.js')
let cart = { items: [] }
cart = addItem(cart, { id: 'tea', name: 'Tea', price: 4.5, qty: 2 })
cart = addItem(cart, { id: 'bread', name: 'Bread', price: 1.2, qty: 1 })
assert.equal(subtotal(cart), 10.2)`,
  },
  {
    id: 'qty',
    name: 'تغيير الكمية',
    source: `const { setQty } = require('./cart.js')
const cart = setQty({ items: [{ id: 'tea', price: 4, qty: 1 }] }, 'tea', 3)
assert.equal(cart.items[0].qty, 3)`,
  },
  {
    id: 'discount',
    name: 'خصم 10% على السعر',
    source: `const { applyDiscount } = require('./discount.js')
const cart = applyDiscount({ items: [{ id: 'tea', price: 20, qty: 1 }] }, 10)
assert.equal(cart.items[0].price, 18)`,
  },
  {
    id: 'shipping',
    name: 'التوصيل مجاني من 50',
    source: `const { shippingFee } = require('./shipping.js')
assert.equal(shippingFee(49), 7)
assert.equal(shippingFee(50), 0)
assert.equal(shippingFee(30, { freeFrom: 20 }), 0)`,
  },
  {
    id: 'stock',
    name: 'حجز المخزون',
    source: `const { reserve } = require('./stock.js')
assert.equal(reserve({ tea: 5 }, 'tea', 2).tea, 3)`,
  },
  {
    id: 'retry',
    name: 'إعادة المحاولة بعد فشل',
    source: `const { withRetry } = require('./retry.js')
let calls = 0
const result = await withRetry(async () => { if (++calls < 2) throw new Error('network'); return 'ok' }, 3)
assert.equal(result, 'ok')`,
  },
  {
    id: 'charge',
    name: 'تحصيل طلب',
    source: `const { chargeOnce } = require('./payment.js')
const result = await chargeOnce({ id: 'o1', total: 12 }, { charge: async () => 'r1' }, new Set())
assert.equal(result.receipt, 'r1')`,
  },
  {
    id: 'order',
    name: 'طلب مدفوع',
    source: `const { placeOrder } = require('./orders.js')
const order = await placeOrder({ id: 'o1', total: 12 }, { gateway: { charge: async () => 'r1' }, ledger: new Set() })
assert.equal(order.status, 'paid')`,
  },
  {
    id: 'checkout-total',
    name: 'مجموع الطلب مع التوصيل',
    source: `const { orderTotal, reserveAll } = require('./checkout.js')
assert.equal(orderTotal({ items: [{ id: 'tea', price: 10, qty: 2 }] }), 27)
assert.equal(reserveAll({ tea: 3 }, { items: [{ id: 'tea', qty: 2 }] }).tea, 1)`,
  },
  {
    id: 'quote',
    name: 'سعر التوصيل',
    source: `const { deliveryQuote } = require('./quotes.js')
assert.equal(deliveryQuote('tunis', 2).price, 10)
assert.equal(deliveryQuote('remote', 2).price, 20)`,
  },
  {
    id: 'session-cart',
    name: 'سلة الزبون ودفعها',
    source: `const { addToCart, cartFor, checkout } = require('./sessions.js')
const customer = { id: 'c1', type: 'guest' }
addToCart(customer, { id: 'tea', price: 4, qty: 1 })
assert.equal(cartFor(customer).items.length, 1)
assert.equal(await checkout(customer, async () => 'r1'), 'r1')
assert.equal(cartFor(customer).items.length, 0)`,
  },
  {
    id: 'bulk',
    name: 'خصم الكمية',
    source: `const { bulkDiscount } = require('./discount.js')
assert.equal(bulkDiscount({ items: [{ id: 'tea', price: 10, qty: 4 }] }).items[0].price, 9)`,
  },
  {
    id: 'minimum',
    name: 'حد أدنى للطلب',
    source: `const { placeOrder } = require('./orders.js')
await assert.rejects(placeOrder({ id: 'o1', total: 3 }, { gateway: { charge: async () => 'r1' }, ledger: new Set() }), /below minimum/)`,
  },
  {
    id: 'price-text',
    name: 'السعر على الإيصال',
    source: `assert.equal(require('./money.js').formatPrice(12.5), '12.50 TND')`,
  },
  {
    id: 'loyal',
    name: 'خصم الزبون الوفي',
    source: `const { loyaltyDiscount } = require('./discount.js')
assert.equal(loyaltyDiscount({ items: [{ id: 'tea', price: 20, qty: 1 }] }, { id: 'c1', orders: 12 }).items[0].price, 18)`,
  },
  {
    id: 'low-stock',
    name: 'قائمة ما يقارب النفاد',
    source: `assert.deepEqual(require('./stock.js').lowStock({ tea: 1, bread: 20 }), ['tea'])`,
  },
  {
    id: 'cancel',
    name: 'إلغاء طلب مدفوع',
    source: `assert.equal(require('./orders.js').canCancel({ id: 'o1', status: 'paid' }), true)`,
  },
]

export const hiddenChecks = [
  {
    id: 'discount-original-untouched',
    name: 'الخصم لا يغيّر السلة الأصلية',
    source: `const { applyDiscount } = require('./discount.js')
const cart = { items: [{ id: 'tea', price: 20, qty: 1 }] }
assert.equal(applyDiscount(cart, 10).items[0].price, 18)
assert.equal(applyDiscount(cart, 10).items[0].price, 18)
assert.equal(cart.items[0].price, 20)
assert.equal(applyDiscount(cart, 50).items[0].price, 10)`,
    // What the customer needs, one line per assertion above, in order.
    steps: [
      'خصم 10% على سعر 20 يعطي 18.',
      'الخصم نفسه مرة ثانية يعطي 18 أيضًا، لا 16.2.',
      'السلة الأصلية تبقى بسعر 20 بعد الخصم.',
      'خصم 50% على السلة نفسها يعطي 10: كل استدعاء يحسب من جديد.',
    ],
  },
  {
    id: 'add-original-untouched',
    name: 'الإضافة لا تغيّر السلة الأصلية',
    source: `const { addItem } = require('./cart.js')
const empty = { items: [] }
const first = addItem(empty, { id: 'tea', price: 4, qty: 1 })
const second = addItem(empty, { id: 'bread', price: 1, qty: 1 })
assert.equal(empty.items.length, 0)
assert.deepEqual(first.items.map((i) => i.id), ['tea'])
assert.deepEqual(second.items.map((i) => i.id), ['bread'])`,
    // What the customer needs, one line per assertion above, in order.
    steps: [
      'السلة الفارغة تبقى فارغة بعد الإضافة إليها.',
      'السلة الأولى فيها الشاي وحده.',
      'السلة الثانية فيها الخبز وحده، لا الشاي معه.',
    ],
  },
  {
    id: 'add-same-item',
    name: 'إضافة الصنف نفسه تجمع الكمية',
    source: `const { addItem } = require('./cart.js')
const cart = addItem({ items: [{ id: 'tea', price: 4, qty: 1 }] }, { id: 'tea', price: 4, qty: 2 })
assert.deepEqual(cart.items.map((i) => i.qty), [3])`,
  },
  {
    id: 'free-from-zero',
    name: 'حد صفر يعني توصيلًا مجانيًا دائمًا',
    source: `const { shippingFee } = require('./shipping.js')
assert.equal(shippingFee(5, { freeFrom: 0 }), 0)
assert.equal(shippingFee(5), 7)`,
    // What the customer needs, one line per assertion above, in order.
    steps: [
      'حد توصيل مجاني قيمته 0 يعني أن كل طلب توصيله مجاني.',
      'دون أي حد، توصيل طلب بـ 5 يكلّف 7.',
    ],
  },
  {
    id: 'qty-zero-removes',
    name: 'الكمية صفر تحذف الصنف',
    source: `const { setQty } = require('./cart.js')
const cart = { items: [{ id: 'tea', price: 4, qty: 2 }] }
assert.equal(setQty(cart, 'tea', 0).items.length, 0)
assert.equal(setQty(cart, 'tea', undefined).items[0].qty, 1)`,
    // What the customer needs, one line per assertion above, in order.
    steps: [
      'الكمية 0 تحذف الصنف من السلة.',
      'كمية لم تصل تعني كمية 1، لا حذفًا.',
    ],
  },
  {
    id: 'declined-not-paid',
    name: 'بطاقة مرفوضة لا تعني طلبًا مدفوعًا',
    source: `const { placeOrder } = require('./orders.js')
const gateway = { charge: async () => { throw new Error('card declined') } }
let order
try { order = await placeOrder({ id: 'o1', total: 12 }, { gateway, ledger: new Set() }) } catch { order = null }
assert.ok(order?.status !== 'paid')`,
    // What the customer needs, one line per assertion above, in order.
    steps: [
      'بطاقة مرفوضة لا تجعل الطلب مدفوعًا.',
    ],
  },
  {
    id: 'no-double-charge',
    name: 'الطلب نفسه لا يُحصّل مرتين',
    source: `const { placeOrder } = require('./orders.js')
let charges = 0
const deps = { gateway: { charge: async () => { charges++; return 'r' } }, ledger: new Set() }
await placeOrder({ id: 'o1', total: 12 }, deps)
try { await placeOrder({ id: 'o1', total: 12 }, deps) } catch { /* refusing the repeat is fine too */ }
assert.equal(charges, 1)
await placeOrder({ id: 'o2', total: 5 }, deps)
assert.equal(charges, 2)`,
    // What the customer needs, one line per assertion above, in order.
    steps: [
      'الطلب نفسه، بالـ id نفسه، يُحصّل مرة واحدة فقط.',
      'طلب جديد بـ id مختلف يُحصّل كالعادة.',
    ],
  },
  {
    id: 'out-of-stock',
    name: 'لا حجز فوق المتوفر',
    source: `const { reserve } = require('./stock.js')
let message = 'no error'
try { reserve({ tea: 1 }, 'tea', 2) } catch (error) { message = error.message }
assert.equal(message, 'out of stock')`,
  },
  {
    id: 'retry-gives-up',
    name: 'إعادة المحاولة تستسلم في النهاية',
    source: `const { withRetry } = require('./retry.js')
let calls = 0
await assert.rejects(withRetry(async () => { calls++; throw new Error('down') }, 3))
assert.equal(calls, 3)`,
  },
  {
    id: 'last-unit',
    name: 'آخر قطعة في المخزون تُباع',
    source: `const { reserve } = require('./stock.js')
assert.equal(reserve({ tea: 2 }, 'tea', 2).tea, 0)`,
    steps: ['يمكن حجز آخر قطعتين في المخزون، فيبقى 0.'],
  },
  {
    id: 'charge-retries',
    name: 'انقطاع واحد لا يُفشل الدفع',
    source: `const { placeOrder } = require('./orders.js')
let calls = 0
const gateway = { charge: async () => { if (++calls === 1) throw new Error('network'); return 'r1' } }
const order = await placeOrder({ id: 'o1', total: 12 }, { gateway, ledger: new Set() })
assert.equal(order.status, 'paid')`,
    steps: ['انقطاع واحد في الشبكة لا يمنع الدفع: المحاولة الثانية تنجح.'],
  },
  {
    id: 'service-fee-text',
    name: 'رسوم الخدمة من صفحة الإعدادات',
    source: `const { orderTotal } = require('./checkout.js')
const cart = { items: [{ id: 'tea', price: 10, qty: 2 }] }
assert.equal(orderTotal(cart, { serviceFee: '1.5' }), 28.5)
assert.equal(orderTotal(cart, { serviceFee: 2 }), 29)`,
    steps: ['رسوم خدمة مكتوبة نصًا، «1.5»، تُجمع كرقم: 20 و7 و1.5 تعطي 28.5.', 'رسوم خدمة رقمية، 2، تُجمع كذلك: 29.'],
  },
  {
    id: 'quote-from-form',
    name: 'الوزن من صفحة الطلب',
    source: `const { deliveryQuote } = require('./quotes.js')
assert.equal(deliveryQuote('tunis', '2').price, 10)`,
    steps: ['وزن يصل نصًا، «2»، يعطي السعر نفسه الذي يعطيه الرقم 2: أي 10.'],
  },
  {
    id: 'quote-per-weight',
    name: 'لكل وزن سعره',
    source: `const { deliveryQuote } = require('./quotes.js')
assert.equal(deliveryQuote('tunis', 1).price, 8)
assert.equal(deliveryQuote('tunis', 3).price, 12)
assert.equal(deliveryQuote('remote', 1).price, 18)`,
    steps: ['طرد بكيلو واحد إلى تونس يكلّف 8.', 'بعده طرد بثلاثة كيلوغرامات إلى تونس يكلّف 12، لا سعر الطرد الأول.', 'وطرد بكيلو واحد إلى منطقة بعيدة يكلّف 18.'],
  },
  {
    id: 'reserve-all-out-of-stock',
    name: 'لا طلب بصنف غير متوفر',
    source: `const { reserveAll } = require('./checkout.js')
let message = 'no error'
try { reserveAll({ tea: 1, bread: 5 }, { items: [{ id: 'bread', qty: 1 }, { id: 'tea', qty: 2 }] }) } catch (error) { message = error.message }
assert.equal(message, 'out of stock')`,
    steps: ['طلب فيه صنف غير متوفر يُرفض كله بخطأ out of stock.'],
  },
  {
    id: 'own-cart',
    name: 'لكل زبون سلته',
    source: `const { addToCart, cartFor } = require('./sessions.js')
const first = { id: 'c1', type: 'guest' }
const second = { id: 'c2', type: 'guest' }
addToCart(first, { id: 'tea', price: 4, qty: 1 })
assert.equal(cartFor(second).items.length, 0)
assert.equal(cartFor(first).items.length, 1)`,
    steps: ['زبون جديد لا يرى في سلته ما أضافه زبون آخر.', 'والزبون الأول يجد الشاي في سلته.'],
  },
  {
    id: 'cart-kept-on-decline',
    name: 'بطاقة مرفوضة لا تفرغ السلة',
    source: `const { addToCart, cartFor, checkout } = require('./sessions.js')
const customer = { id: 'c1', type: 'member' }
addToCart(customer, { id: 'tea', price: 4, qty: 1 })
try { await checkout(customer, async () => { throw new Error('card declined') }) } catch { /* expected */ }
assert.equal(cartFor(customer).items.length, 1)`,
    steps: ['بعد بطاقة مرفوضة تبقى السلة كما كانت، ليحاول الزبون ببطاقة أخرى.'],
  },
  {
    id: 'failed-charge-retry',
    name: 'دفع فشل يمكن إعادته',
    source: `const { placeOrder } = require('./orders.js')
const ledger = new Set()
const declined = { charge: async () => { throw new Error('card declined') } }
try { await placeOrder({ id: 'o1', total: 12 }, { gateway: declined, ledger }) } catch { /* expected */ }
let charges = 0
const working = { charge: async () => { charges++; return 'r1' } }
const order = await placeOrder({ id: 'o1', total: 12 }, { gateway: working, ledger })
assert.equal(charges, 1)
assert.equal(order.status, 'paid')`,
    steps: ['بعد بطاقة مرفوضة، يُحصّل الطلب نفسه حين يعيد الزبون المحاولة ببطاقة أخرى.', 'ويصبح الطلب مدفوعًا.'],
  },
  {
    id: 'bulk-edges',
    name: 'خصم الكمية من 3 قطع',
    source: `const { bulkDiscount } = require('./discount.js')
const cart = { items: [{ id: 'tea', price: 10, qty: 3 }, { id: 'salt', price: 2, qty: 2 }] }
const after = bulkDiscount(cart)
assert.equal(after.items[0].price, 9)
assert.equal(after.items[1].price, 2)
assert.equal(cart.items[0].price, 10)`,
    steps: ['3 علب شاي بالضبط تأخذ الخصم: 9 بدل 10.', 'علبتا ملح فقط لا تأخذان خصمًا.', 'والسلة الأصلية تبقى بسعرها 10.'],
  },
  {
    id: 'minimum-edges',
    name: 'الحد الأدنى بالضبط',
    source: `const { placeOrder } = require('./orders.js')
let charges = 0
const deps = () => ({ gateway: { charge: async () => { charges++; return 'r' } }, ledger: new Set() })
assert.equal((await placeOrder({ id: 'o1', total: 5 }, deps())).status, 'paid')
charges = 0
await assert.rejects(placeOrder({ id: 'o2', total: 4.99 }, deps()), /below minimum/)
assert.equal(charges, 0)`,
    steps: ['طلب بـ 5 بالضبط يُقبل.', 'طلب بـ 4.99 يُرفض بخطأ below minimum.', 'ولا يُحصَّل منه مليم قبل الرفض.'],
  },
  {
    id: 'price-text-edges',
    name: 'السعر بخانتين دائمًا',
    source: `const { formatPrice } = require('./money.js')
assert.equal(formatPrice(3), '3.00 TND')
assert.equal(formatPrice(0), '0.00 TND')
assert.equal(formatPrice(1.005), '1.01 TND')`,
    steps: ['السعر 3 يُكتب 3.00 TND.', 'المجاني يُكتب 0.00 TND.', 'و1.005 يُكتب 1.01 TND، بتقريب الحساب نفسه.'],
  },
  {
    id: 'loyal-from-five',
    name: 'الوفي من 5 طلبات',
    source: `const { loyaltyDiscount } = require('./discount.js')
const cart = () => ({ items: [{ id: 'tea', price: 20, qty: 1 }] })
assert.equal(loyaltyDiscount(cart(), { id: 'c1', orders: 5 }).items[0].price, 18)
assert.equal(loyaltyDiscount(cart(), { id: 'c2', orders: 4 }).items[0].price, 20)`,
    steps: ['زبون طلب 5 مرات من قبل يأخذ الخصم: 18 بدل 20.', 'زبون طلب 4 مرات فقط يدفع 20.'],
  },
  {
    id: 'low-stock-edges',
    name: 'القائمة بلا ما نفد',
    source: `const list = require('./stock.js').lowStock({ tea: 3, bread: 4, salt: 0, rice: 1 })
assert.ok(list.includes('tea'))
assert.ok(!list.includes('bread'))
assert.ok(!list.includes('salt'))
assert.ok(list.includes('rice'))`,
    steps: ['صنف بقيت منه 3 قطع يظهر في القائمة.', 'صنف بقيت منه 4 لا يظهر.', 'صنف نفد تمامًا لا يظهر هنا، فله قائمة أخرى.', 'وصنف بقيت منه قطعة واحدة يظهر.'],
  },
  {
    id: 'cancel-too-late',
    name: 'لا إلغاء بعد خروج السائق',
    source: `const { canCancel } = require('./orders.js')
assert.equal(canCancel({ id: 'o1', status: 'paid' }), true)
assert.equal(canCancel({ id: 'o2', status: 'shipped' }), false)
assert.equal(canCancel({ id: 'o3', status: 'delivered' }), false)`,
    steps: ['طلب مدفوع لم يخرج بعد يمكن إلغاؤه.', 'طلب خرج مع السائق (shipped) لا يُلغى.', 'وطلب وصل (delivered) لا يُلغى.'],
  },
]
