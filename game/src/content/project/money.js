// Prices are in whole currency units with two decimals.
function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100
}

// How a price is printed on the receipt.
function formatPrice(n) {
  return `${round2(n).toFixed(2)} TND`
}

module.exports = { round2, formatPrice }
