import generated from '../content/generated/missions.json'
import { patterns, sites } from '../content/patterns.js'
import { projectFiles } from '../content/project/index.js'
import { stories } from '../content/stories.js'
import { generateDay } from '../engine/generate.js'

// Only sites the quality gate approved may appear in the game.
const approved = sites.filter((site) => generated.siteIds.includes(site.id))

export const buildMissions = (seed, level = null, day = 1, used = [], kinds = undefined) =>
  generateDay({ seed, level, day, used, kinds, sites: approved, patterns, stories, files: projectFiles })

/** The lesson a site teaches, through its pattern. */
export const lessonOf = (siteId) => {
  const site = sites.find((s) => s.id === siteId)
  return patterns.find((p) => p.id === site?.patternId)?.lesson ?? null
}

export const randomSeed = () => Math.random().toString(36).slice(2, 8)

export function formatTime(minutes) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
}

/** Tab id of the scratch editor. */
export const SNIPPET = 'snippet'
