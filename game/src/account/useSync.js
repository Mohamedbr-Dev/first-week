import { useCallback, useEffect, useRef, useState } from 'react'
import { SAVE_KEY } from '../world/save.js'
import { api } from './api.js'
import { createPusher, decideOnSignIn, keepRemote } from './sync.js'

function storage() {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/**
 * Keeps the signed-in player's save in the account.
 * Nothing is pushed until this device's save and the account's have been compared,
 * so an old device never overwrites newer progress. Each push names the account version it grew from;
 * if another device saved since, the server refuses it and the two saves are compared again.
 * Returns { onSaved, choice, choose, gameKey, failing, flush }:
 * - choice: { local, remote } while the player must pick a save, else null
 * - gameKey: changes when the game must reload its save from storage
 */
export function useSync({ token, signOut }) {
  const [choice, setChoice] = useState(null)
  const [gameKey, setGameKey] = useState(0)
  const [failing, setFailing] = useState(false)
  const [epoch, setEpoch] = useState(0) // bumped to compare the saves again
  const pusher = useRef(null)
  const ready = useRef(false)
  const base = useRef(null) // updated_at of the account save this device last saw

  useEffect(() => {
    ready.current = false
    setChoice(null)
    setFailing(false)
    if (!token) return

    let conflicted = false
    const current = createPusher({
      push: async (world) => {
        const result = await api.putSave(token, world, base.current)
        if (result.ok) base.current = result.data.updated_at
        else if (result.error === 'bad_token') signOut()
        else if (result.error === 'conflict' && !conflicted) {
          conflicted = true
          ready.current = false
          setEpoch((n) => n + 1)
        }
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
      base.current = remote.ok ? remote.data.updated_at : null
      const decision = decideOnSignIn(storage()?.getItem(SAVE_KEY) ?? null, remote.ok ? remote.data.save : null)
      if (decision.action === 'ask') return setChoice(decision)
      if (decision.action === 'load-remote') {
        keepRemote(storage(), decision.remote, decision.local)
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
      if (!conflicted) current.flush()
      current.stop()
      unsubscribe()
    }
  }, [token, signOut, epoch])

  const onSaved = useCallback((world) => {
    if (!ready.current) return
    pusher.current.schedule(world)
    if (world.phase === 'summary') pusher.current.flush()
  }, [])

  const choose = useCallback(
    (which) => {
      if (!choice) return
      if (which === 'remote') {
        keepRemote(storage(), choice.remote, choice.local)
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
