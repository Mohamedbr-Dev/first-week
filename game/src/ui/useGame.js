import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { hiddenChecks, visibleChecks } from '../content/checks.js'
import { scoreReview } from '../engine/review.js'
import { runInBrowser } from '../runner/browserRun.js'
import { levelAfterFirst, newDay, reduce, weekAfter } from '../world/reducer.js'
import { DAYS } from '../world/rules.js'
import { BACKUP_KEY, SAVE_KEY, importSave, loadWorld, saveWorld } from '../world/save.js'
import { buildMissions, randomSeed } from './day.js'

function getStorage() {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

const freshDay = (seed) => newDay({ seed, missions: buildMissions(seed) })
const dayOf = (seed, level, week) =>
  newDay({ seed, level, week, missions: buildMissions(seed, level, week.day, week.used) })

/** First state: the saved day, unless the link asks for another seed. */
function init(storage) {
  const wanted = new URLSearchParams(location.search).get('seed')
  const { world, problem } = loadWorld(storage)
  if (world && (!wanted || wanted === world.seed)) return { world, problem }

  if (world) {
    try {
      storage.setItem(BACKUP_KEY, JSON.stringify(world))
      return { world: freshDay(wanted), problem: 'replaced' }
    } catch {
      return { world, problem } // no room for a backup: keep the day in progress
    }
  }
  return { world: freshDay(wanted || randomSeed()), problem }
}

const forgetSeedInUrl = () => history.replaceState(null, '', location.pathname)

/** onSaved(world): called after each successful save on this device, unless another tab took over. */
export function useGame({ onSaved } = {}) {
  const storage = useMemo(getStorage, [])
  const [first] = useState(() => init(storage))
  const [world, setWorld] = useState(first.world)
  const [problem, setProblem] = useState(first.problem)
  const [otherTab, setOtherTab] = useState(false)
  const [busy, setBusy] = useState(false)
  // Changes whenever a different day is loaded, so the screens reset with it.
  const [dayKey, setDayKey] = useState(0)
  const busyRef = useRef(false)

  const { day, used } = world.week
  // A loaded day keeps the missions it was saved with.
  const kindKey = Object.values(world.missions).map((m) => m.kind).join(',')
  const missions = useMemo(
    () => buildMissions(world.seed, world.level, day, used, kindKey.split(',')),
    [world.seed, world.level, day, used, kindKey],
  )
  const dispatch = useCallback((action) => setWorld((current) => reduce(current, action)), [])

  // The link has done its job. Left in place, a reload would restart the day.
  useEffect(forgetSeedInUrl, [])

  const onSavedRef = useRef(onSaved)
  onSavedRef.current = onSaved
  useEffect(() => {
    if (otherTab) return
    if (saveWorld(storage, world)) onSavedRef.current?.(world)
    else setProblem('unavailable')
  }, [world, otherTab, storage])

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === SAVE_KEY || event.key === null) setOtherTab(true)
    }
    addEventListener('storage', onStorage)
    return () => removeEventListener('storage', onStorage)
  }, [])

  /** One job at a time: a double click must not cost twice. */
  const exclusive = async (job) => {
    if (busyRef.current) return null
    busyRef.current = true
    setBusy(true)
    try {
      return await job()
    } finally {
      busyRef.current = false
      setBusy(false)
    }
  }

  const run = (missionId, snippet) =>
    exclusive(async () => {
      const { files } = world.missions[missionId]
      const result = await runInBrowser(snippet === undefined ? { files, checks: [...visibleChecks] } : { files, snippet })
      if (result.status === 'done')
        dispatch({ type: 'RUN', missionId, passed: result.checks.every((c) => c.status === 'pass') })
      return result
    })

  const deploy = (missionId) =>
    exclusive(async () => {
      const { files, hintsUsed } = world.missions[missionId]
      const result = await runInBrowser({ files, checks: [...visibleChecks, ...hiddenChecks] })
      if (result.status !== 'done') return result

      const healthy = result.checks.every((c) => c.status === 'pass')
      if (missionId === 'm1' && !world.level) {
        const level = levelAfterFirst({ healthy, hintsUsed })
        dispatch({ type: 'SET_LEVEL', level, missions: buildMissions(world.seed, level, day, used, kindKey.split(',')) })
      }
      const failures = result.checks.filter((c) => c.status === 'fail')
      const { symptomCheckId } = missions.find((m) => m.id === missionId)
      const symptom = failures.find((c) => c.id === symptomCheckId)
      const regression = !healthy && !symptom
      dispatch({
        type: 'DEPLOY',
        missionId,
        healthy,
        ...(regression && { cause: 'regression', check: failures[0].name }),
        ...(symptom && { progress: { checkId: symptom.id, passed: symptom.passed } }),
      })
      return null
    })

  const review = (mission, marked, verdict) =>
    dispatch({
      type: 'REVIEW',
      missionId: mission.id,
      verdict,
      score: scoreReview({ faulty: mission.faultyLines, marked, verdict }),
    })

  const load = (next) => {
    setWorld(next)
    setDayKey((key) => key + 1)
  }

  return {
    world,
    missions,
    dayKey,
    busy,
    problem,
    otherTab,
    dispatch,
    run,
    deploy,
    review,
    /** The same day again, from the same morning. On Monday the level is measured again. */
    replay: () => load(world.week.day === 1 ? freshDay(world.seed) : dayOf(world.seed, world.level, world.week)),
    /** The next day of this week, or after Friday a new week. */
    nextDay: () =>
      load(world.week.day >= DAYS ? freshDay(randomSeed()) : dayOf(world.seed, world.level, weekAfter(world))),
    /** Back to the day a ?seed= link replaced. */
    restoreDay: () => {
      load(importSave(storage.getItem(BACKUP_KEY)))
      setProblem(null)
    },
    /** Returns false when the text is not a valid save. */
    restore: (text) => {
      try {
        load(importSave(text))
        return true
      } catch {
        return false
      }
    },
  }
}
