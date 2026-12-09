const { round2 } = require('./money.js')

// Returns the cart as the customer sees it after a percentage discount.
function applyDiscount(cart, percent) {
  const factor = 1 - percent / 100
  const items = cart.items.map((item) => ({ ...item, price: round2(item.price * factor) }))
  return { ...cart, items }
}

// Items bought 3 or more at a time get 10% off their price.
function bulkDiscount(cart) {
  const items = cart.items.map((item) => (item.qty >= 3 ? { ...item, price: round2(item.price * 0.9) } : item))
  return { ...cart, items }
}

// customer is { id, orders }: orders counts the orders they placed before this one.
function loyaltyDiscount(cart, customer) {
  if (customer.orders < 5) {
    return cart
  }
  return applyDiscount(cart, 10)
}

module.exports = { applyDiscount, bulkDiscount, loyaltyDiscount }
