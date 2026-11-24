const STANDARD_FEE = 7
const DEFAULT_FREE_FROM = 50

// settings.freeFrom: the subtotal from which delivery is free.
function shippingFee(subtotal, settings = {}) {
  const freeFrom = settings.freeFrom ?? DEFAULT_FREE_FROM

  if (subtotal >= freeFrom) {
    return 0
  }
  return STANDARD_FEE
}

module.exports = { shippingFee }
