// Prices are in whole currency units with two decimals.
function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100
}

module.exports = { round2 }
