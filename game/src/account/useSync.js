import { useCallback, useEffect, useRef, useState } from 'react'
import { BACKUP_KEY, SAVE_KEY } from '../world/save.js'
import { api } from './api.js'
import { createPusher, decideOnSignIn } from './sync.js'

function storage() {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/** Puts the account's save on this device, keeping the device's own save as the backup. */
function keepRemote(world) {
  const store = storage()
  if (!store) return
  try {
    const old = store.getItem(SAVE_KEY)
    if (old !== null) store.setItem(BACKUP_KEY, old)
    store.setItem(SAVE_KEY, JSON.stringify(world))
  } catch {
    // No room: the game keeps this device's save.
  }
}

/**
 * Keeps the signed-in player's save in the account.
 * Nothing is pushed until this device's save and the account's have been compared,
 * so an old device never overwrites newer progress.
 * Returns { onSaved, choice, choose, gameKey, failing, flush }:
 * - choice: { local, remote } while the player must pick a save, else null
 * - gameKey: changes when the game must reload its save from storage
 */
export function useSync({ token, signOut }) {
  const [choice, setChoice] = useState(null)
  const [gameKey, setGameKey] = useState(0)
  const [failing, setFailing] = useState(false)
  const pusher = useRef(null)
  const ready = useRef(false)

  useEffect(() => {
    ready.current = false
    setChoice(null)
    setFailing(false)
    if (!token) return

    const current = createPusher({
      push: async (world) => {
        const result = await api.putSave(token, world)
        if (result.error === 'bad_token') signOut()
        return result
      },
    })
    pusher.current = current
    const unsubscribe = current.subscribe(() => setFailing(current.failing()))
    let cancelled = false

    ;(async () => {
      const remote = await api.getSave(token)
      if (cancelled) return
      if (!remote.ok && remote.error !== 'no_save') {
        if (remote.error === 'bad_token') signOut()
        else setFailing(true) // unknown account state: push nothing until the next visit
        return
      }
      const decision = decideOnSignIn(storage()?.getItem(SAVE_KEY) ?? null, remote.ok ? remote.data.save : null)
      if (decision.action === 'ask') return setChoice(decision)
      if (decision.action === 'load-remote') {
        keepRemote(decision.remote)
        setGameKey((key) => key + 1)
      }
      ready.current = true
      if (decision.action === 'upload-local') {
        current.schedule(decision.local)
        current.flush()
      }
    })()

    const onHide = () => current.flush()
    addEventListener('pagehide', onHide)
    return () => {
      cancelled = true
      removeEventListener('pagehide', onHide)
      current.flush()
      current.stop()
      unsubscribe()
    }
  }, [token, signOut])

  const onSaved = useCallback((world) => {
    if (!ready.current) return
    pusher.current.schedule(world)
    if (world.phase === 'summary') pusher.current.flush()
  }, [])

  const choose = useCallback(
    (which) => {
      if (!choice) return
      if (which === 'remote') {
        keepRemote(choice.remote)
        setGameKey((key) => key + 1)
      } else {
        pusher.current.schedule(choice.local)
        pusher.current.flush()
      }
      ready.current = true
      setChoice(null)
    },
    [choice],
  )

  const flush = useCallback(() => pusher.current?.flush(), [])

  return { onSaved, choice, choose, gameKey, failing, flush }
}
