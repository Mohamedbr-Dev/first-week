import { describe, expect, test } from 'vitest'
import { createApi } from '../src/account/api.js'

const USER = { id: 'u1', email: 'sara@example.com', name: 'Sara' }

/** A fetch that answers every call with one status and body, and records the calls. */
function fakeFetch(status, body) {
  const calls = []
  const impl = async (url, init = {}) => {
    calls.push({ url, ...init })
    return { ok: status < 400, status, json: async () => body }
  }
  return { impl, calls }
}

describe('createApi', () => {
  test('signup sends the form and returns the token', async () => {
    const { impl, calls } = fakeFetch(201, { token: 't', user: USER })
    const api = createApi('http://api.test', impl)
    expect(await api.signup({ email: 'sara@example.com', name: 'Sara', password: 'long-enough' })).toEqual({
      ok: true,
      data: { token: 't', user: USER },
    })
    expect(calls[0].url).toBe('http://api.test/api/auth/signup')
    expect(calls[0].method).toBe('POST')
    expect(JSON.parse(calls[0].body)).toEqual({ email: 'sara@example.com', name: 'Sara', password: 'long-enough' })
  })

  test('calls with a token send it', async () => {
    const { impl, calls } = fakeFetch(200, USER)
    await createApi('http://api.test', impl).me('abc')
    expect(calls[0].headers.Authorization).toBe('Bearer abc')
  })

  test('putSave sends the world', async () => {
    const { impl, calls } = fakeFetch(200, { updated_at: 'now' })
    await createApi('http://api.test', impl).putSave('abc', { seed: 'demo' })
    expect(calls[0].method).toBe('PUT')
    expect(JSON.parse(calls[0].body)).toEqual({ seed: 'demo' })
  })

  test.each([
    [409, { detail: 'email_taken' }, 'email_taken'],
    [401, { detail: 'bad_credentials' }, 'bad_credentials'],
    [429, { detail: 'too_many_attempts' }, 'too_many_attempts'],
    [401, { detail: 'bad_token' }, 'bad_token'],
    [404, { detail: 'no_save' }, 'no_save'],
    [413, { detail: 'too_large' }, 'too_large'],
    [422, { detail: [{ loc: ['body', 'password'] }] }, 'invalid'],
    [500, { detail: 'boom' }, 'offline'],
    [502, null, 'offline'],
  ])('status %i %j → %s', async (status, body, error) => {
    const { impl } = fakeFetch(status, body)
    expect(await createApi('http://api.test', impl).login({ email: 'a', password: 'b' })).toEqual({ ok: false, error })
  })

  test('a fetch that fails is offline, never a throw', async () => {
    const api = createApi('http://api.test', async () => {
      throw new TypeError('Failed to fetch')
    })
    expect(await api.getSave('abc')).toEqual({ ok: false, error: 'offline' })
  })

  test('a body that is not JSON is offline', async () => {
    const api = createApi('http://api.test', async () => ({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError('bad')
      },
    }))
    expect(await api.me('abc')).toEqual({ ok: false, error: 'offline' })
  })
})

describe('createSession', async () => {
  const { createSession, TOKEN_KEY, USER_KEY } = await import('../src/account/session.js')

  function memory(entries = {}) {
    const map = new Map(Object.entries(entries))
    return {
      getItem: (k) => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => map.set(k, String(v)),
      removeItem: (k) => map.delete(k),
      map,
    }
  }
  const stored = () => ({ [TOKEN_KEY]: 'tok', [USER_KEY]: JSON.stringify(USER) })

  test('no token: signed out, no call', async () => {
    let called = false
    const session = createSession(memory(), { me: async () => ((called = true), { ok: true, data: USER }) })
    await session.start()
    expect(session.get()).toEqual({ token: null, user: null })
    expect(called).toBe(false)
  })

  test('a stored token is used at once, then checked', async () => {
    const session = createSession(memory(stored()), { me: async () => ({ ok: true, data: { ...USER, name: 'Sara B' } }) })
    expect(session.get().user.name).toBe('Sara')
    await session.start()
    expect(session.get()).toEqual({ token: 'tok', user: { ...USER, name: 'Sara B' } })
  })

  test('a rejected token signs out quietly', async () => {
    const storage = memory(stored())
    const session = createSession(storage, { me: async () => ({ ok: false, error: 'bad_token' }) })
    await session.start()
    expect(session.get()).toEqual({ token: null, user: null })
    expect(storage.map.has(TOKEN_KEY)).toBe(false)
  })

  test('a server that does not answer keeps the session', async () => {
    const session = createSession(memory(stored()), { me: async () => ({ ok: false, error: 'offline' }) })
    await session.start()
    expect(session.get().token).toBe('tok')
  })

  test('signIn and signOut store and forget, and tell listeners', async () => {
    const storage = memory()
    const session = createSession(storage, {})
    let heard = 0
    session.subscribe(() => heard++)
    session.signIn('t2', USER)
    expect(JSON.parse(storage.getItem(USER_KEY))).toEqual(USER)
    session.signOut()
    expect(storage.getItem(TOKEN_KEY)).toBe(null)
    expect(heard).toBe(2)
  })

  test('a broken stored user is ignored', () => {
    const session = createSession(memory({ [TOKEN_KEY]: 'tok', [USER_KEY]: '{nope' }), {})
    expect(session.get()).toEqual({ token: null, user: null })
  })
})

describe('saves and the account version', () => {
  test('putSave sends the version it is based on, and keeps the request alive past page close', async () => {
    const { impl, calls } = fakeFetch(200, { updated_at: 'v2' })
    await createApi('http://api.test', impl).putSave('abc', { seed: 'demo' }, 'v1')
    expect(calls[0].headers['X-Save-Base']).toBe('v1')
    expect(calls[0].keepalive).toBe(true)
  })

  test('a first save sends no version', async () => {
    const { impl, calls } = fakeFetch(200, { updated_at: 'v1' })
    await createApi('http://api.test', impl).putSave('abc', { seed: 'demo' }, null)
    expect(calls[0].headers['X-Save-Base']).toBeUndefined()
  })

  test('a save too big for keepalive is sent without it', async () => {
    const { impl, calls } = fakeFetch(200, { updated_at: 'v1' })
    await createApi('http://api.test', impl).putSave('abc', { pad: 'x'.repeat(70_000) }, null)
    expect(calls[0].keepalive).toBe(false)
  })

  test('an out-of-date save is a conflict', async () => {
    const { impl } = fakeFetch(409, { detail: 'conflict' })
    expect(await createApi('http://api.test', impl).putSave('abc', {}, 'v0')).toEqual({ ok: false, error: 'conflict' })
  })

  test('a request that never answers ends as offline', async () => {
    const hang = (url, init) =>
      new Promise((_, reject) => init.signal?.addEventListener('abort', () => reject(new DOMException('', 'AbortError'))))
    const api = createApi('http://api.test', hang, { timeoutMs: 20 })
    expect(await api.login({ email: 'a', password: 'b' })).toEqual({ ok: false, error: 'offline' })
  })
})
