const { round2 } = require('./money.js')

// A cart is { items: [{ id, name, price, qty }] }.

function setQty(cart, id, qty) {
  const next = qty ?? 1
  if (next <= 0) {
    return { ...cart, items: cart.items.filter((item) => item.id !== id) }
  }
  return {
    ...cart,
    items: cart.items.map((item) => (item.id === id ? { ...item, qty: next } : item)),
  }
}

function addItem(cart, item) {
  const existing = cart.items.find((other) => other.id === item.id)
  if (existing) {
    return setQty(cart, item.id, existing.qty + item.qty)
  }
  return { ...cart, items: [...cart.items, { ...item }] }
}

function subtotal(cart) {
  let sum = 0
  for (const item of cart.items) {
    sum += item.price * item.qty
  }
  return round2(sum)
}

module.exports = { addItem, setQty, subtotal }
