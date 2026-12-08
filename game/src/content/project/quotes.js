const { round2 } = require('./money.js')

const PACKAGING_KG = 0.5
// Delivery quotes are slow to compute, so each one is kept for later.
const quotes = new Map()

// city is 'tunis' or 'remote'. kilos may arrive as text from the order form.
function deliveryQuote(city, kilos) {
  const key = `${city}:${kilos}`
  if (!quotes.has(key)) {
    const weight = Number(kilos) + PACKAGING_KG
    quotes.set(key, { city, price: round2(5 + weight * 2 + (city === 'remote' ? 10 : 0)) })
  }
  return quotes.get(key)
}

module.exports = { deliveryQuote }
