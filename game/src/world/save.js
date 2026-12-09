import { firstWeek } from './reducer.js'
import { DAYS } from './rules.js'

export const SAVE_KEY = 'first-week/save'
export const BACKUP_KEY = 'first-week/backup'

const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v)
const STATUSES = ['locked', 'open', 'deployed', 'solved', 'rolled-back', 'unfinished']

function isMission(m) {
  return (
    isObject(m) &&
    ['bug', 'pr', 'feature', 'vague', 'incident'].includes(m.kind) &&
    STATUSES.includes(m.status) &&
    isObject(m.files) &&
    Object.values(m.files).every((source) => typeof source === 'string') &&
    Number.isFinite(m.hintsUsed) &&
    Number.isFinite(m.deploys) &&
    typeof m.exploded === 'boolean' &&
    // Saves from before «اسأل سلمى» have no list yet.
    (m.explained === undefined || (Array.isArray(m.explained) && m.explained.every((fn) => typeof fn === 'string'))) &&
    // Only a vague request has questions asked.
    (m.requested === undefined || (Array.isArray(m.requested) && m.requested.every(Number.isInteger)))
  )
}

const isStrings = (list) => Array.isArray(list) && list.every((item) => typeof item === 'string')

function isWeek(week) {
  return (
    isObject(week) &&
    Number.isInteger(week.day) &&
    week.day >= 1 &&
    week.day <= DAYS &&
    isStrings(week.used) &&
    Array.isArray(week.past) &&
    week.past.every((day) => isObject(day) && ['broken', 'saved', 'unfinished'].every((key) => isStrings(day[key]))) &&
    isObject(week.start) &&
    Number.isFinite(week.start.trust) &&
    Number.isFinite(week.start.satisfaction)
  )
}

/** One day's state, whatever the save version. */
function isDay(w) {
  return (
    isObject(w) &&
    typeof w.seed === 'string' &&
    [w.minutes, w.trust, w.satisfaction].every(Number.isFinite) &&
    [null, 'solo', 'support'].includes(w.level) &&
    ['work', 'summary'].includes(w.phase) &&
    isObject(w.missions) &&
    ['m1', 'm2', 'm3'].every((id) => isMission(w.missions[id])) &&
    // From Wednesday a day has a fourth mission.
    Object.keys(w.missions).every((id) => ['m1', 'm2', 'm3', 'm4'].includes(id) && isMission(w.missions[id])) &&
    Array.isArray(w.pending) &&
    w.pending.every((p) => isObject(p) && Number.isFinite(p.at) && isMission(w.missions[p.missionId])) &&
    Array.isArray(w.events) &&
    w.events.every((e) => isObject(e) && typeof e.type === 'string' && Number.isFinite(e.at))
  )
}

function parse(text) {
  const world = JSON.parse(text)
  // Phase 1 saved a single day: it becomes Monday of a new week.
  if (isDay(world) && world.version === 1) return { ...world, version: 2, week: firstWeek() }
  if (!isDay(world) || world.version !== 2 || !isWeek(world.week)) throw new Error('not a valid save')
  return world
}

export function saveWorld(storage, world) {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(world))
    return true
  } catch {
    return false
  }
}

/** Never throws. A broken save is copied to the backup key, never silently dropped. */
export function loadWorld(storage) {
  let text
  try {
    text = storage.getItem(SAVE_KEY)
  } catch {
    return { world: null, problem: 'unavailable' }
  }
  if (text === null) return { world: null, problem: null }

  try {
    return { world: parse(text), problem: null }
  } catch {
    try {
      storage.setItem(BACKUP_KEY, text)
    } catch {
      // Nothing more to do: the original is still under SAVE_KEY until the next save.
    }
    return { world: null, problem: 'corrupt' }
  }
}

export const exportSave = (world) => JSON.stringify(world)
export const importSave = parse
