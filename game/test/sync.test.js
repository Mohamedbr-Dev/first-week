import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { createPusher, decideOnSignIn, sameSave } from '../src/account/sync.js'
import { buildMissions } from '../src/ui/day.js'
import { newDay, reduce } from '../src/world/reducer.js'

const monday = newDay({ seed: 'demo', missions: buildMissions('demo') })
const later = reduce(monday, { type: 'END_DAY' })
const asked = reduce(monday, { type: 'ASK', missionId: 'm1' })
const text = (world) => JSON.stringify(world)

/** The same object with its keys in another order, as Postgres JSONB gives it back. */
function shuffled(value) {
  if (Array.isArray(value)) return value.map(shuffled)
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.keys(value).reverse().map((key) => [key, shuffled(value[key])]))
  return value
}

describe('decideOnSignIn', () => {
  test('nothing anywhere', () => expect(decideOnSignIn(null, null).action).toBe('none'))
  test('only the account has a save', () => {
    const decision = decideOnSignIn(null, monday)
    expect(decision.action).toBe('load-remote')
    expect(decision.remote).toEqual(monday)
  })
  test('only this device has a save', () => {
    const decision = decideOnSignIn(text(monday), null)
    expect(decision.action).toBe('upload-local')
    expect(decision.local).toEqual(monday)
  })
  test('a broken account save is replaced by the device save', () =>
    expect(decideOnSignIn(text(monday), { version: 2, nonsense: true }).action).toBe('upload-local'))
  test('a broken account save and nothing here', () =>
    expect(decideOnSignIn(null, { nonsense: true }).action).toBe('none'))
  test('a broken device save gives way to the account', () =>
    expect(decideOnSignIn('{nope', monday).action).toBe('load-remote'))
  test('the same save: nothing to ask', () => expect(decideOnSignIn(text(monday), monday).action).toBe('none'))
  test('the same save with keys in another order: nothing to ask', () =>
    expect(decideOnSignIn(text(monday), shuffled(monday)).action).toBe('none'))
  test('an untouched new day here gives way to the account', () => {
    const fresh = newDay({ seed: 'other', missions: buildMissions('other') })
    expect(decideOnSignIn(text(fresh), later).action).toBe('load-remote')
  })
  test('an untouched new day and no account save: upload it', () => {
    const fresh = newDay({ seed: 'other', missions: buildMissions('other') })
    expect(decideOnSignIn(text(fresh), null).action).toBe('upload-local')
  })
  test('two different saves: ask', () => {
    const decision = decideOnSignIn(text(asked), later)
    expect(decision.action).toBe('ask')
    expect(decision.local).toEqual(asked)
    expect(decision.remote).toEqual(later)
  })
})

test('sameSave ignores key order only', () => {
  expect(sameSave({ a: 1, b: [1, { c: 2, d: 3 }] }, { b: [1, { d: 3, c: 2 }], a: 1 })).toBe(true)
  expect(sameSave({ a: [1, 2] }, { a: [2, 1] })).toBe(false)
})

describe('createPusher', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  function recorder(results = []) {
    const pushed = []
    const push = async (world) => {
      pushed.push(world)
      return results.shift() ?? { ok: true }
    }
    return { pushed, push }
  }

  test('three changes within the delay make one push of the last', async () => {
    const { pushed, push } = recorder()
    const pusher = createPusher({ push, delay: 2000 })
    pusher.schedule({ n: 1 })
    await vi.advanceTimersByTimeAsync(500)
    pusher.schedule({ n: 2 })
    pusher.schedule({ n: 3 })
    await vi.advanceTimersByTimeAsync(1999)
    expect(pushed).toEqual([])
    await vi.advanceTimersByTimeAsync(1)
    expect(pushed).toEqual([{ n: 3 }])
  })

  test('a failed push is retried with the next change, and tells listeners', async () => {
    const { pushed, push } = recorder([{ ok: false, error: 'offline' }])
    const pusher = createPusher({ push, delay: 2000 })
    const heard = []
    pusher.subscribe(() => heard.push(pusher.failing()))
    pusher.schedule({ n: 1 })
    await vi.advanceTimersByTimeAsync(2000)
    expect(pusher.failing()).toBe(true)
    pusher.schedule({ n: 2 })
    await vi.advanceTimersByTimeAsync(2000)
    expect(pushed).toEqual([{ n: 1 }, { n: 2 }])
    expect(pusher.failing()).toBe(false)
    expect(heard).toEqual([true, false])
  })

  test('flush pushes at once, and only once', async () => {
    const { pushed, push } = recorder()
    const pusher = createPusher({ push, delay: 2000 })
    pusher.schedule({ n: 1 })
    await pusher.flush()
    expect(pushed).toEqual([{ n: 1 }])
    await vi.advanceTimersByTimeAsync(5000)
    expect(pushed).toHaveLength(1)
  })

  test('a change during a push is pushed after it', async () => {
    let release
    const pushed = []
    const push = (world) => {
      pushed.push(world)
      return pushed.length === 1 ? new Promise((r) => (release = () => r({ ok: true }))) : { ok: true }
    }
    const pusher = createPusher({ push, delay: 100 })
    pusher.schedule({ n: 1 })
    await vi.advanceTimersByTimeAsync(100)
    pusher.schedule({ n: 2 })
    await vi.advanceTimersByTimeAsync(100)
    expect(pushed).toEqual([{ n: 1 }])
    release()
    await vi.advanceTimersByTimeAsync(100)
    expect(pushed).toEqual([{ n: 1 }, { n: 2 }])
  })

  test('stop drops what is waiting', async () => {
    const { pushed, push } = recorder()
    const pusher = createPusher({ push, delay: 100 })
    pusher.schedule({ n: 1 })
    pusher.stop()
    await vi.advanceTimersByTimeAsync(500)
    expect(pushed).toEqual([])
  })
})

describe('keepRemote', async () => {
  const { keepRemote } = await import('../src/account/sync.js')
  const { BACKUP_KEY, SAVE_KEY } = await import('../src/world/save.js')
  const store = (entries = {}) => {
    const map = new Map(Object.entries(entries))
    return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), map }
  }

  test('a week with progress here is kept as the backup', () => {
    const s = store({ [SAVE_KEY]: text(asked) })
    keepRemote(s, later, asked)
    expect(JSON.parse(s.map.get(SAVE_KEY))).toEqual(later)
    expect(JSON.parse(s.map.get(BACKUP_KEY))).toEqual(asked)
  })

  test('an untouched day or a broken save does not replace the backup', () => {
    const fresh = newDay({ seed: 'other', missions: buildMissions('other') })
    const s = store({ [SAVE_KEY]: text(fresh), [BACKUP_KEY]: '{broken original' })
    keepRemote(s, later, fresh)
    keepRemote(s, later, null)
    expect(s.map.get(BACKUP_KEY)).toBe('{broken original')
    expect(JSON.parse(s.map.get(SAVE_KEY))).toEqual(later)
  })
})
