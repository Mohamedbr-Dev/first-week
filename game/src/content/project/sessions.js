// Each customer's open cart, kept between visits. A customer is { id, type }.
const carts = new Map()
const keyOf = (customer) => customer.id

function cartFor(customer) {
  if (!carts.has(keyOf(customer))) {
    carts.set(keyOf(customer), { items: [] })
  }
  return carts.get(keyOf(customer))
}

function addToCart(customer, item) {
  const cart = cartFor(customer)
  carts.set(keyOf(customer), { ...cart, items: [...cart.items, { ...item }] })
}

// pay(cart) returns a receipt, or throws when the card is declined.
async function checkout(customer, pay) {
  const cart = cartFor(customer)
  const receipt = await pay(cart)
  carts.set(keyOf(customer), { ...cart, items: [] })
  return receipt
}

module.exports = { cartFor, addToCart, checkout }
