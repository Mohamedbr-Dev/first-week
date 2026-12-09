import { explanations } from '../content/explanations.js'
import * as rules from './rules.js'

const clamp = (n) => Math.max(0, Math.min(100, n))

const score = (world, { trust, satisfaction }) => ({
  ...world,
  trust: clamp(world.trust + trust),
  satisfaction: clamp(world.satisfaction + satisfaction),
})

const log = (world, type, missionId, extra) => ({
  ...world,
  events: [...world.events, { at: world.minutes, type, missionId, ...extra }],
})

const patch = (world, id, change) => ({
  ...world,
  missions: { ...world.missions, [id]: { ...world.missions[id], ...change } },
})

const entries = (world) => Object.entries(world.missions)
const isOpen = (world) => entries(world).some(([, m]) => m.status === 'open')
const isCode = (mission) => mission.kind !== 'pr'

function open(world, id) {
  if (world.missions[id]?.status !== 'locked') return world
  return log(patch(world, id, { status: 'open', openedAt: world.minutes }), 'ticket-opened', id)
}

/** Finishing a mission opens the one after it, if it is still waiting. */
function openAfter(world, missionId) {
  const ids = Object.keys(world.missions)
  return open(world, ids[ids.indexOf(missionId) + 1])
}

/** Monday morning, before anything happened. */
export const firstWeek = () => ({
  day: 1,
  used: [],
  past: [],
  start: { trust: rules.START_TRUST, satisfaction: rules.START_SATISFACTION },
})

export function newDay({ seed, missions, level = null, week = firstWeek() }) {
  const world = {
    version: 2,
    seed,
    minutes: rules.DAY_START,
    trust: week.start.trust,
    satisfaction: week.start.satisfaction,
    level,
    phase: 'work',
    missions: Object.fromEntries(
      missions.map(({ id, siteId, kind, files }) => [
        id,
        { siteId, kind, status: 'locked', files, hintsUsed: 0, deploys: 0, exploded: false, openedAt: null },
      ]),
    ),
    pending: [],
    events: [],
    week,
  }
  return open(log(world, 'day-start', null), Object.keys(world.missions)[0])
}

const recover = (value, start) =>
  value >= start ? value : Math.round(value + (start - value) * rules.MORNING_RECOVERY)

/** What the next morning inherits from the day that just ended. */
export function weekAfter(world) {
  const { week } = world
  const siteOf = (id) => world.missions[id]?.siteId ?? null
  const sitesOf = (ids) => ids.map(siteOf).filter(Boolean)
  const { broken, saved, unfinished, lessonFrom } = summaryOf(world)
  return {
    day: week.day + 1,
    used: [...week.used, ...sitesOf(Object.keys(world.missions))],
    past: [
      ...week.past,
      { broken: sitesOf(broken), saved: sitesOf(saved), unfinished: sitesOf(unfinished), lessonSite: lessonFrom && siteOf(lessonFrom) },
    ],
    start: {
      trust: recover(world.trust, rules.START_TRUST),
      satisfaction: recover(world.satisfaction, rules.START_SATISFACTION),
    },
  }
}

export const levelAfterFirst = ({ healthy, hintsUsed }) => (healthy && hintsUsed === 0 ? 'solo' : 'support')

/** Lands one delayed result: thanks, an explosion, or a bounced review. */
function settle(world, { missionId, good, bounced, caught, cause, falseMarks }) {
  const { kind } = world.missions[missionId]
  for (let i = 0; i < falseMarks; i++) world = score(world, rules.FALSE_MARK)
  if (falseMarks) world = log(world, 'false-marks', missionId)

  if (good) return log(score(patch(world, missionId, { status: 'solved' }), rules.GOOD[kind]), 'good', missionId)

  const reopened = { status: 'open', openedAt: world.minutes }
  if (bounced) return log(score(patch(world, missionId, reopened), rules.BOUNCED), 'bounced', missionId, { caught })
  const exploded = patch(world, missionId, { ...reopened, exploded: true, cause })
  return log(score(exploded, rules.BAD[kind]), 'explosion', missionId, { cause })
}

function settleWhere(world, isDue) {
  const due = world.pending.filter(isDue)
  return due.reduce(settle, { ...world, pending: world.pending.filter((p) => !isDue(p)) })
}

function endDay(world) {
  world = settleWhere(world, () => true)
  const left = entries(world).filter(([, m]) => m.status === 'open' || m.status === 'locked')
  for (const [id] of left) world = score(patch(world, id, { status: 'unfinished' }), rules.UNFINISHED)
  return { ...log(world, 'day-end', null, { unfinished: left.length }), phase: 'summary' }
}

function drainIncident(world) {
  const { every } = rules.INCIDENT_DRAIN
  for (const [id, m] of entries(world)) {
    const elapsed = world.minutes - m.openedAt
    if (m.kind === 'incident' && m.status === 'open' && elapsed > 0 && elapsed % every === 0)
      world = log(score(world, rules.INCIDENT_DRAIN), 'drain', id)
  }
  return world
}

function advance(world, minutes) {
  for (let i = 0; i < minutes && world.phase === 'work'; i++) {
    world = { ...world, minutes: world.minutes + 1 }
    world = drainIncident(settleWhere(world, (p) => p.at <= world.minutes))
    if (world.minutes >= rules.DAY_END) world = endDay(world)
  }
  return world
}

/** With nothing left to do, skip to the next news; with no news left, end the day. */
function fastForward(world) {
  while (world.phase === 'work' && !isOpen(world)) {
    if (!world.pending.length) return endDay(world)
    world = advance(world, Math.min(...world.pending.map((p) => p.at)) - world.minutes)
  }
  return world
}

const schedule = (world, cost, outcome) => ({
  ...world,
  pending: [...world.pending, { at: world.minutes + cost + rules.OUTCOME_DELAY, falseMarks: 0, ...outcome }],
})

const handlers = {
  EDIT(world, mission, { missionId, file, source }) {
    if (!isCode(mission)) return world
    return patch(world, missionId, { files: { ...mission.files, [file]: source } })
  },

  RUN(world, mission, { missionId }) {
    if (!isCode(mission)) return world
    return advance(log(world, 'ran', missionId), rules.COST.RUN)
  },

  ASK(world, mission, { missionId }) {
    if (mission.hintsUsed >= rules.MAX_HINTS) return world
    const asked = patch(world, missionId, { hintsUsed: mission.hintsUsed + 1 })
    return advance(log(asked, 'asked', missionId, { hint: mission.hintsUsed }), rules.COST.ASK)
  },

  EXPLAIN(world, mission, { missionId, fn }) {
    const explained = mission.explained ?? []
    if (!Object.hasOwn(explanations, fn) || explained.includes(fn)) return world
    const told = patch(world, missionId, { explained: [...explained, fn] })
    return advance(log(told, 'explained', missionId, { fn }), rules.COST.EXPLAIN)
  },

  REQUEST(world, mission, { missionId, question }) {
    const requested = mission.requested ?? []
    const valid = Number.isInteger(question) && question >= 0 && question < rules.QUESTIONS
    if (mission.kind !== 'vague' || !valid || requested.includes(question)) return world
    const asked = patch(world, missionId, { requested: [...requested, question] })
    return advance(log(asked, 'requested', missionId, { question }), rules.COST.REQUEST)
  },

  DEPLOY(world, mission, { missionId, healthy, cause = 'symptom', check, progress }) {
    if (!isCode(mission)) return world
    world = schedule(world, rules.COST.DEPLOY, {
      missionId,
      good: healthy,
      cause: { type: cause, ...(check !== undefined && { check }), ...(progress && { progress }) },
    })
    world = patch(world, missionId, { status: 'deployed', deploys: mission.deploys + 1 })
    return openAfter(advance(log(world, 'deployed', missionId), rules.COST.DEPLOY), missionId)
  },

  REVIEW(world, mission, { missionId, verdict, score: result }) {
    if (isCode(mission)) return world
    world = schedule(world, rules.COST.REVIEW, {
      missionId,
      good: result.outcome === 'good',
      bounced: result.outcome !== 'good' && verdict !== 'approve',
      caught: result.caught,
      cause: { type: 'approved' },
      falseMarks: result.falseMarks,
    })
    world = patch(world, missionId, { status: 'deployed', deploys: mission.deploys + 1 })
    return openAfter(advance(log(world, 'reviewed', missionId, { verdict }), rules.COST.REVIEW), missionId)
  },

  ROLLBACK(world, mission, { missionId }) {
    if (mission.kind !== 'incident') return world
    world = score(patch(world, missionId, { status: 'rolled-back' }), rules.ROLLBACK)
    return advance(log(world, 'rollback', missionId), rules.COST.ROLLBACK)
  },
}

function setLevel(world, { level, missions }) {
  if (world.level) return world
  const replaced = missions
    .filter(({ id }) => world.missions[id]?.status === 'locked')
    .reduce((w, { id, files }) => patch(w, id, { files }), world)
  return { ...replaced, level }
}

/** Pure. Returns the very same object when the action has no effect. */
export function reduce(world, action) {
  if (world.phase !== 'work') return world
  if (action.type === 'END_DAY') return endDay(world)
  if (action.type === 'SET_LEVEL') return setLevel(world, action)

  const mission = world.missions[action.missionId]
  const handler = handlers[action.type]
  if (!handler || mission?.status !== 'open') return world
  const next = handler(world, mission, action)
  return next === world ? world : fastForward(next)
}

export function summaryOf(world) {
  const ids = entries(world).map(([id]) => id)
  const broken = ids.filter((id) => world.missions[id].exploded)
  const saved = ids.filter((id) => ['solved', 'rolled-back'].includes(world.missions[id].status))
  const unfinished = ids.filter((id) => world.missions[id].status === 'unfinished')
  const firstExplosion = world.events.find((e) => e.type === 'explosion')?.missionId
  return { broken, saved, unfinished, lessonFrom: firstExplosion ?? saved[0] ?? null }
}
