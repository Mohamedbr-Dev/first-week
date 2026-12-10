// Technical terms stay in English, the way developers say them.
// Each one used between backticks in the game text gets a short explanation here.
import { localized } from './locale.js'

const glossaryAr = {
  array: 'قائمة مرتبة من القيم، مثل السلة ومنتجاتها.',
  object: 'مجموعة خصائص لها أسماء، مثل سعر المنتج وكميته.',
  'by reference': 'تمرير العنوان لا نسخة: من يغيّر القيمة يغيّرها عند الجميع.',
  falsy: 'قيمة يعاملها الشرط كأنها false، مثل الصفر والنص الفارغ.',
  default: 'القيمة التي يُختار استعمالها حين لا تصل قيمة.',
  Promise: 'وعد بنتيجة ستصل لاحقًا: نجاح أو خطأ.',
  async: 'function ترجع Promise فورًا، ويكتمل عملها لاحقًا.',
  idempotent: 'عملية تعطي النتيجة نفسها مهما تكررت.',
  loop: 'تكرار سطور حتى يتحقق شرط، وقد لا يتوقف أبدًا.',
  string: 'نص، حتى لو كان شكله رقمًا مثل «2».',
  number: 'رقم يمكن الجمع والضرب به.',
  catch: 'الجزء الذي يستلم الخطأ حين يُرمى، ويقرر ماذا يفعل به.',
  cache: 'مخزن مؤقت لنتائج حُسبت من قبل، كي لا تُحسب مرة أخرى.',
}

const glossaryEn = {
  array: 'An ordered list of values, like a cart and its items.',
  object: 'A set of named properties, like a product\'s price and quantity.',
  'by reference': 'Passing the address, not a copy: whoever changes the value changes it for everyone.',
  falsy: 'A value a condition treats like false, such as zero or an empty string.',
  default: 'The value chosen when no value arrives.',
  Promise: 'A promise of a result that comes later: success or an error.',
  async: 'A function that returns a Promise straight away and finishes its work later.',
  idempotent: 'An operation that gives the same result however many times it repeats.',
  loop: 'Repeating lines until a condition holds, and maybe never stopping.',
  string: 'Text, even when it looks like a number, such as "2".',
  number: 'A number you can add and multiply.',
  catch: 'The part that receives an error when it is thrown, and decides what to do with it.',
  cache: 'A temporary store of results computed before, so they are not computed again.',
}

export const glossary = localized({ ar: glossaryAr, en: glossaryEn })
