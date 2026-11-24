const { withRetry } = require('./retry.js')

// The ledger is a Set with the ids of orders that were already charged.
async function chargeOnce(order, gateway, ledger) {
  if (ledger.has(order.id)) {
    return { orderId: order.id, repeated: true }
  }
  const receipt = await withRetry(() => gateway.charge(order.total), 2)
  ledger.add(order.id)
  return { orderId: order.id, receipt }
}

module.exports = { chargeOnce }
