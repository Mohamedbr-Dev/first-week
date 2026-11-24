import { applySite } from './mutate.js'
import { createRng } from './rng.js'

const KINDS = ['bug', 'pr', 'incident']

/** Builds the day's three missions. The first is always easy: it measures the player. */
export function generateDay({ seed, level, sites, patterns, stories, files }) {
  return KINDS.map((kind, index) => {
    const difficulty = index > 0 && level === 'solo' ? 2 : 1
    const options = sites.filter((site) => site.kind === kind && site.difficulty === difficulty)
    if (!options.length) throw new Error(`no ${kind} site with difficulty ${difficulty}`)

    // One stream per kind, so the level never changes the first mission.
    const site = createRng(`${seed}:${kind}`).pick(options)
    const pattern = patterns.find((p) => p.id === site.patternId)
    const broken = applySite(files, site)
    return {
      id: `m${index + 1}`,
      siteId: site.id,
      kind,
      difficulty,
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
