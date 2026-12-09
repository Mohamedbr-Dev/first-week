import { useSyncExternalStore } from 'react'
import { api } from './api.js'

export const TOKEN_KEY = 'first-week/token'
export const USER_KEY = 'first-week/user'
const SIGNED_OUT = { token: null, user: null }

function safe(storage, fn) {
  try {
    return storage && fn(storage)
  } catch {
    return null
  }
}

/** The signed-in player, kept in storage. Shared by every page through useSession(). */
export function createSession(storage, client) {
  let state = SIGNED_OUT
  const listeners = new Set()
  const set = (next) => {
    state = next
    for (const listener of listeners) listener()
  }

  const token = safe(storage, (s) => s.getItem(TOKEN_KEY))
  const user = safe(storage, (s) => JSON.parse(s.getItem(USER_KEY)))
  if (token && user?.id) state = { token, user }

  const signIn = (token, user) => {
    safe(storage, (s) => (s.setItem(TOKEN_KEY, token), s.setItem(USER_KEY, JSON.stringify(user))))
    set({ token, user })
  }
  const signOut = () => {
    safe(storage, (s) => (s.removeItem(TOKEN_KEY), s.removeItem(USER_KEY)))
    set(SIGNED_OUT)
  }

  return {
    get: () => state,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    signIn,
    signOut,
    /** Checks a stored token. A server that does not answer keeps the session as it is. */
    async start() {
      if (!state.token) return
      const result = await client.me(state.token)
      if (result.ok) signIn(state.token, result.data)
      else if (result.error === 'bad_token') signOut()
    },
  }
}

function browserStorage() {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export const session = createSession(browserStorage(), api)

export function useSession() {
  const state = useSyncExternalStore(session.subscribe, session.get)
  return { ...state, signIn: session.signIn, signOut: session.signOut }
}
