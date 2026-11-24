// Stock is a plain object: { [productId]: quantity }.
function reserve(stock, id, qty) {
  const available = stock[id] ?? 0
  if (available < qty) {
    throw new Error('out of stock')
  }
  return { ...stock, [id]: available - qty }
}

module.exports = { reserve }
