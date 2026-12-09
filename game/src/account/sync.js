import { buildMissions } from '../ui/day.js'
import { newDay } from '../world/reducer.js'
import { BACKUP_KEY, SAVE_KEY, importSave } from '../world/save.js'

function valid(text) {
  if (typeof text !== 'string') return null
  try {
    return importSave(text)
  } catch {
    return null
  }
}

/** JSON with object keys sorted: Postgres JSONB does not keep key order. */
function stable(value) {
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`
  if (value && typeof value === 'object')
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stable(value[key])}`)
      .join(',')}}`
  return JSON.stringify(value)
}

export const sameSave = (a, b) => stable(a) === stable(b)

/** A Monday morning nobody has touched: what /play saves on a new device before any sign-in. */
export const untouched = (world) => sameSave(world, newDay({ seed: world.seed, missions: buildMissions(world.seed) }))

/**
 * What to do when a signed-in player meets this device's save.
 * localText: the raw save on this device, or null. remoteSave: the account's save object, or null.
 * Returns { action, local, remote } with action 'none' | 'load-remote' | 'upload-local' | 'ask'.
 * A save that is not valid counts as no save, so a broken one is never loaded.
 * An untouched new day here gives way to the account's save.
 */
export function decideOnSignIn(localText, remoteSave) {
  const local = valid(localText)
  const remote = remoteSave ? valid(JSON.stringify(remoteSave)) : null
  const action =
    !local && !remote ? 'none'
    : !local ? 'load-remote'
    : !remote ? 'upload-local'
    : sameSave(local, remote) ? 'none'
    : untouched(local) ? 'load-remote'
    : 'ask'
  return { action, local, remote }
}

/**
 * Puts the account's save on this device. The device's own week becomes the backup,
 * unless it holds no progress: then an older backup (perhaps a broken save) is kept.
 */
export function keepRemote(storage, remote, local) {
  if (!storage) return
  try {
    if (local && !untouched(local)) storage.setItem(BACKUP_KEY, JSON.stringify(local))
    storage.setItem(SAVE_KEY, JSON.stringify(remote))
  } catch {
    // No room: the game keeps this device's save.
  }
}

/**
 * Sends the latest world after `delay` ms without changes. One push at a time; the last world wins.
 * push(world) resolves to { ok }. failing() is true after a failed push, until one succeeds.
 */
export function createPusher({ push, delay = 2000 }) {
  let waiting = null // the world not sent yet
  let timer = null
  let inFlight = null
  let failing = false
  let stopped = false
  const listeners = new Set()

  const setFailing = (value) => {
    if (failing === value) return
    failing = value
    for (const listener of listeners) listener()
  }

  async function send() {
    clearTimeout(timer)
    timer = null
    if (stopped || waiting === null) return
    if (inFlight) return inFlight.then(send)
    const world = waiting
    waiting = null
    inFlight = Promise.resolve(push(world))
      .catch(() => ({ ok: false }))
      .then((result) => {
        inFlight = null
        setFailing(!result.ok)
      })
    await inFlight
    if (waiting !== null && !timer) timer = setTimeout(send, delay)
  }

  return {
    schedule(world) {
      if (stopped) return
      waiting = world
      clearTimeout(timer)
      timer = setTimeout(send, delay)
    },
    flush: send,
    stop() {
      stopped = true
      clearTimeout(timer)
      waiting = null
    },
    failing: () => failing,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}
