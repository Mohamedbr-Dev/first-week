const { chargeOnce } = require('./payment.js')

const MIN_ORDER = 5

async function placeOrder(order, { gateway, ledger }) {
  if (order.total <= 0) {
    throw new Error('empty order')
  }
  if (order.total < MIN_ORDER) {
    throw new Error('below minimum')
  }
  await chargeOnce(order, gateway, ledger)
  return { ...order, status: 'paid' }
}

// order.status is 'paid', 'shipped' or 'delivered'.
function canCancel(order) {
  return order.status === 'paid'
}

module.exports = { placeOrder, canCancel }
