import { DIFFICULTY, SLOT } from '../world/rules.js'
import { applySite } from './mutate.js'
import { createRng } from './rng.js'

/** Monday and Tuesday have three missions; from Wednesday a feature or a vague request comes before the incident. */
export function kindsFor(day, daySeed) {
  const extra = { 3: 'feature', 4: 'vague' }[day] ?? (day >= 5 ? createRng(`${daySeed}:extra`).pick(['feature', 'vague']) : null)
  return extra ? ['bug', 'pr', extra, 'incident'] : ['bug', 'pr', 'incident']
}

/** The sites closest to the wanted difficulty. */
function nearest(list, difficulty) {
  const gap = (site) => Math.abs(site.difficulty - difficulty)
  const best = Math.min(...list.map(gap))
  return list.filter((site) => gap(site) === best)
}

/**
 * Builds one day's missions. Monday uses the week's seed as it is, so a phase 1
 * link still opens the same day. Sites not used earlier in the week come first.
 * `kinds` keeps a saved day as it was, even if the rules changed since.
 */
export function generateDay({ seed, day = 1, level, used = [], kinds, sites, patterns, stories, files }) {
  const wanted = DIFFICULTY[level === 'solo' ? 'solo' : 'support'][day - 1]
  const daySeed = day === 1 ? seed : `${seed}:${day}`

  return (kinds ?? kindsFor(day, daySeed)).map((kind, index) => {
    const ofKind = sites.filter((site) => site.kind === kind && (site.earliestDay ?? 1) <= day)
    if (!ofKind.length) throw new Error(`no ${kind} site`)
    const fresh = ofKind.filter((site) => !used.includes(site.id))
    const options = nearest(fresh.length ? fresh : ofKind, wanted[SLOT[kind]])

    // One stream per kind, so the level never changes the first mission.
    const site = createRng(`${daySeed}:${kind}`).pick(options)
    const pattern = patterns.find((p) => p.id === site.patternId)
    const broken = applySite(files, site)
    return {
      id: `m${index + 1}`,
      siteId: site.id,
      kind,
      difficulty: site.difficulty,
      symptomCheckId: site.symptomCheckId,
      files: broken.files,
      faultyLines: broken.faultyLines,
      story: stories[site.id],
      hints: pattern.hints,
      lesson: pattern.lesson,
      ...(site.prBefore === undefined ? {} : { prBefore: site.prBefore, prFile: site.file }),
    }
  })
}
