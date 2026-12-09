import { API_URL } from './config.js'

const KNOWN = ['email_taken', 'bad_credentials', 'too_many_attempts', 'bad_token', 'no_save', 'too_large']

/**
 * The accounts API. Every call resolves to { ok: true, data } or { ok: false, error }; it never throws.
 * error: one of KNOWN, 'invalid' (the server refused the form) or 'offline' (no usable answer).
 */
export function createApi(baseUrl, fetchImpl = (...args) => fetch(...args)) {
  async function call(path, { method = 'GET', token, body } = {}) {
    const headers = {}
    if (token) headers.Authorization = `Bearer ${token}`
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    let response, data
    try {
      response = await fetchImpl(`${baseUrl}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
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
    putSave: (token, world) => call('/api/save', { method: 'PUT', token, body: world }),
  }
}

export const api = createApi(API_URL)
