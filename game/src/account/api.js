import { API_URL } from './config.js'

const KNOWN = ['email_taken', 'bad_credentials', 'too_many_attempts', 'bad_token', 'no_save', 'too_large', 'conflict']
// A sleeping free server takes up to a minute to wake; past this, give up.
const TIMEOUT_MS = 70_000
// Browsers refuse keepalive bodies over 64 KB.
const KEEPALIVE_MAX = 60_000

/**
 * The accounts API. Every call resolves to { ok: true, data } or { ok: false, error }; it never throws.
 * error: one of KNOWN ('conflict': the account moved on since `base`), 'invalid' (the server refused the form) or 'offline' (no usable answer).
 */
export function createApi(baseUrl, fetchImpl = (...args) => fetch(...args), { timeoutMs = TIMEOUT_MS } = {}) {
  async function call(path, { method = 'GET', token, body, headers: extra = {} } = {}) {
    const headers = { ...extra }
    if (token) headers.Authorization = `Bearer ${token}`
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    const text = body === undefined ? undefined : JSON.stringify(body)
    let response, data
    try {
      response = await fetchImpl(`${baseUrl}${path}`, {
        method,
        headers,
        body: text,
        // A save sent as the page closes must outlive the page.
        keepalive: text !== undefined && text.length < KEEPALIVE_MAX,
        signal: AbortSignal.timeout(timeoutMs),
      })
      data = await response.json()
    } catch {
      return { ok: false, error: 'offline' }
    }
    if (response.ok) return { ok: true, data }
    const detail = data?.detail
    if (KNOWN.includes(detail)) return { ok: false, error: detail }
    if (response.status === 422) return { ok: false, error: 'invalid' }
    return { ok: false, error: 'offline' }
  }

  return {
    signup: (form) => call('/api/auth/signup', { method: 'POST', body: form }),
    login: (form) => call('/api/auth/login', { method: 'POST', body: form }),
    me: (token) => call('/api/auth/me', { token }),
    getSave: (token) => call('/api/save', { token }),
    /** base: the updated_at of the account save this world grew from, or null for a first save. */
    putSave: (token, world, base) =>
      call('/api/save', { method: 'PUT', token, body: world, headers: base ? { 'X-Save-Base': base } : {} }),
  }
}

export const api = createApi(API_URL)
