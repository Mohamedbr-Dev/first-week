// Stock is a plain object: { [productId]: quantity }.
function reserve(stock, id, qty) {
  const available = stock[id] ?? 0
  if (available < qty) {
    throw new Error('out of stock')
  }
  return { ...stock, [id]: available - qty }
}

// Products to order again soon, for the warehouse board.
function lowStock(stock) {
  return Object.keys(stock).filter((id) => stock[id] > 0 && stock[id] <= 3)
}

module.exports = { reserve, lowStock }
