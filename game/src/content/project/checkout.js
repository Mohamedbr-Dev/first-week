const { subtotal } = require('./cart.js')
const { round2 } = require('./money.js')
const { shippingFee } = require('./shipping.js')
const { reserve } = require('./stock.js')

// settings.serviceFee may arrive as text from the admin page.
function orderTotal(cart, settings = {}) {
  const sum = subtotal(cart)
  const service = Number(settings.serviceFee ?? 0)
  return round2(sum + shippingFee(sum, settings) + service)
}

// Reserves every item of the cart, or throws and reserves nothing.
function reserveAll(stock, cart) {
  let left = stock
  for (const item of cart.items) {
    left = reserve(left, item.id, item.qty)
  }
  return left
}

module.exports = { orderTotal, reserveAll }
