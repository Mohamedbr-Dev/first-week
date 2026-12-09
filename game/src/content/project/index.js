import cart from './cart.js?raw'
import checkout from './checkout.js?raw'
import discount from './discount.js?raw'
import money from './money.js?raw'
import orders from './orders.js?raw'
import payment from './payment.js?raw'
import quotes from './quotes.js?raw'
import retry from './retry.js?raw'
import sessions from './sessions.js?raw'
import shipping from './shipping.js?raw'
import stock from './stock.js?raw'

const sources = { cart, checkout, discount, money, orders, payment, quotes, retry, sessions, shipping, stock }

/** The company's healthy code base, as text the player can edit. */
export const projectFiles = Object.fromEntries(
  Object.entries(sources).map(([name, source]) => [`${name}.js`, source.replaceAll('\r\n', '\n')]),
)
