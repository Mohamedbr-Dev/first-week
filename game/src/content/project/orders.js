const { chargeOnce } = require('./payment.js')

async function placeOrder(order, { gateway, ledger }) {
  if (order.total <= 0) {
    throw new Error('empty order')
  }
  await chargeOnce(order, gateway, ledger)
  return { ...order, status: 'paid' }
}

module.exports = { placeOrder }
