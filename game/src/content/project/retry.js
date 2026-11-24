// Calls fn until it succeeds, at most `times` times.
async function withRetry(fn, times) {
  let lastError
  for (let attempt = 1; attempt <= times; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error
    }
  }
  throw lastError
}

module.exports = { withRetry }
