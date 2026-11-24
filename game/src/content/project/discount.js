const { round2 } = require('./money.js')

// Returns the cart as the customer sees it after a percentage discount.
function applyDiscount(cart, percent) {
  const factor = 1 - percent / 100
  const items = cart.items.map((item) => ({ ...item, price: round2(item.price * factor) }))
  return { ...cart, items }
}

module.exports = { applyDiscount }
