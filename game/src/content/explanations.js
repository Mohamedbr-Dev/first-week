// What a senior says when asked about one function: what it takes, what it returns,
// and who calls it. Never the fix, but often the fact the fix depends on.
import { localized } from './locale.js'

const explanationsAr = {
  setQty:
    'تستلم سلة ورقم صنف وكمية جديدة، وترجع السلة بالكمية الجديدة. صفحة السلة تستدعيها كلما ضغط الزبون + أو −، وقد ترسل 0، وقد لا ترسل كمية أصلًا.',
  addItem:
    'تضيف صنفًا إلى السلة وترجع السلة الجديدة. إن كان الصنف موجودًا تجمع الكميتين. صفحة المتجر تبدأ كل زبون جديد من السلة الفارغة نفسها.',
  subtotal:
    'تجمع سعر كل صنف مضروبًا في كميته، وتقرّب النتيجة لخانتين. صفحة الدفع وحساب التوصيل يعتمدان عليها.',
  applyDiscount:
    'تستلم سلة ونسبة خصم، وترجع السلة كما يراها الزبون بعد الخصم. صفحة السلة تستدعيها في كل مرة تُعرض فيها: أي مرات كثيرة على السلة نفسها، وأحيانًا بنسب مختلفة.',
  round2: 'تقرّب الرقم لخانتين عشريتين، لأن الأسعار بالقروش. كل حساب مالي في المشروع يمر بها.',
  placeOrder:
    'تستلم الطلب وأدوات الدفع، وتحصّل المبلغ، ثم ترجع الطلب بحالة paid. صفحة الدفع تعرض «تم الدفع» حين ترى هذه الحالة، فلا يجوز أن تظهر قبل أن يقبل البنك.',
  chargeOnce:
    'تحصّل الطلب من البنك مرة واحدة. الـ ledger يحفظ أرقام الطلبات التي دُفعت. الزبون قد يضغط «ادفع» مرتين، والشبكة قد ترسل الـ request نفسه مرتين.',
  withRetry:
    'تعيد محاولة function فشلت، حتى عدد محدد من المرات. نستعملها مع البنك لأن الشبكة تنقطع أحيانًا. ترجع أول نتيجة ناجحة، أو آخر خطأ.',
  shippingFee:
    'تحسب سعر التوصيل من مجموع السلة: 7، أو مجانًا من حد معيّن. الحد الافتراضي 50، وكل متجر يستطيع اختيار حده من الإعدادات.',
  orderTotal:
    'تحسب ما يدفعه الزبون: مجموع السلة، وسعر التوصيل، ورسوم الخدمة. المدير يكتب رسوم الخدمة في صفحة الإعدادات.',
  reserveAll:
    'تحجز كل أصناف السلة من المخزون معًا، وترجع المخزون الجديد. صفحة الدفع تستدعيها قبل أن تأخذ المال، وتعتمد عليها لتعرف هل كل شيء متوفر.',
  deliveryQuote:
    'تحسب سعر توصيل طرد حسب المدينة والوزن، وتحفظ كل سعر لأن الحساب بطيء. الوزن يصل من صفحة الطلب كما كتبه الزبون.',
  cartFor:
    'ترجع السلة المفتوحة لزبون معيّن، وتنشئ له سلة فارغة إن لم تكن له سلة. الزائر بلا حساب نوعه guest، والمسجّل نوعه member.',
  addToCart: 'تضيف صنفًا إلى سلة الزبون المحفوظة. صفحة المنتج تستدعيها عند كل ضغطة على «أضف إلى السلة».',
  checkout:
    'تأخذ سلة الزبون وتدفع ثمنها عبر pay، ثم تفرغ السلة وترجع الإيصال. pay ترمي خطأ حين يرفض البنك البطاقة، والزبون عادةً يجرّب بطاقة أخرى.',
  reserve:
    'تحجز كمية من المخزون وترجع المخزون الجديد. إن لم تكفِ الكمية ترمي خطأ out of stock، وصفحة الطلب تعرض للزبون رسالة بذلك.',
  bulkDiscount:
    'تستلم السلة وترجعها كما يراها الزبون بعد عرض الكمية. صفحة المتجر تعرض السلة الأصلية بجانب الجديدة، فتحتاج الاثنتين سليمتين.',
  loyaltyDiscount:
    'تستلم السلة والزبون، وترجع السلة بعد خصم الوفاء إن استحقه. في الزبون رقم يعدّ طلباته السابقة، ولا شيء غيره يقول إنه وفي.',
  canCancel:
    'تستلم طلبًا وترجع true أو false. زر «ألغِ الطلب» يظهر للزبون فقط حين ترجع true. حالة الطلب تتغير من paid إلى shipped حين يأخذه السائق، ثم delivered.',
  formatPrice:
    'تستلم رقمًا وترجع النص الذي يُطبع على الإيصال. المبلغ المدفوع نفسه يمر قبلها بـ round2.',
  lowStock:
    'تستلم المخزون كله وترجع قائمة بأرقام الأصناف. لوحة المخزن تعرض هذه القائمة كما هي كل صباح.',
}

const explanationsEn = {
  setQty:
    'Takes a cart, an item id and a new quantity, and returns the cart with the new quantity. The cart page calls it every time the customer presses + or −; it may send 0, and it may send no quantity at all.',
  addItem:
    'Adds an item to the cart and returns the new cart. If the item is already there it adds up the two quantities. The shop page starts every new customer from the same empty cart.',
  subtotal:
    'Adds up each item price times its quantity, and rounds the result to two decimals. The checkout page and the delivery price both rely on it.',
  applyDiscount:
    'Takes a cart and a discount percentage, and returns the cart as the customer sees it after the discount. The cart page calls it every time it is shown: many times on the same cart, sometimes with different percentages.',
  round2: 'Rounds a number to two decimals, because prices are in cents. Every money calculation in the project goes through it.',
  placeOrder:
    'Takes the order and the payment tools, charges the amount, then returns the order with status paid. The checkout page shows "Paid" when it sees that status, so it must never show before the bank accepts.',
  chargeOnce:
    'Charges the order at the bank once. The ledger keeps the ids of orders already paid. A customer may press "Pay" twice, and the network may send the same request twice.',
  withRetry:
    'Retries a function that failed, up to a set number of times. We use it with the bank because the network drops sometimes. Returns the first successful result, or the last error.',
  shippingFee:
    'Works out the delivery price from the cart total: 7, or free from a certain threshold. The default threshold is 50, and every shop can pick its own in the settings.',
  orderTotal:
    'Works out what the customer pays: the cart total, the delivery price and the service fee. The manager types the service fee on the settings page.',
  reserveAll:
    'Reserves every item in the cart from stock together, and returns the new stock. The checkout page calls it before taking the money, and relies on it to know whether everything is available.',
  deliveryQuote:
    'Works out the delivery price of a parcel from the city and the weight, and keeps every price because the calculation is slow. The weight comes from the order form exactly as the customer typed it.',
  cartFor:
    'Returns the open cart of a given customer, creating an empty one if they have none. A visitor without an account has type guest; a registered one has type member.',
  addToCart: 'Adds an item to the customer\'s saved cart. The product page calls it on every press of "Add to cart".',
  checkout:
    "Takes the customer's cart and pays for it through pay, then empties the cart and returns the receipt. pay throws an error when the bank declines the card, and the customer usually tries another card.",
  reserve:
    'Reserves a quantity from stock and returns the new stock. If there is not enough it throws an out of stock error, and the order page shows the customer a message about it.',
  bulkDiscount:
    'Takes the cart and returns it as the customer sees it after the quantity offer. The shop page shows the original cart next to the new one, so it needs both intact.',
  loyaltyDiscount:
    'Takes the cart and the customer, and returns the cart after the loyalty discount if they earned it. The customer holds a count of their earlier orders, and nothing else says they are loyal.',
  canCancel:
    'Takes an order and returns true or false. The "Cancel order" button only shows when it returns true. An order goes from paid to shipped when the driver takes it, then delivered.',
  formatPrice:
    'Takes a number and returns the text printed on the receipt. The amount actually paid goes through round2 before it.',
  lowStock:
    'Takes the whole stock and returns a list of item ids. The warehouse dashboard shows this list as it is every morning.',
}

export const explanations = localized({ ar: explanationsAr, en: explanationsEn })

/** The functions defined in this source that a senior can explain, in order. */
export const explainable = (source) =>
  [...source.matchAll(/function\s+(\w+)/g)].map(([, name]) => name).filter((name) => Object.hasOwn(explanations, name))
