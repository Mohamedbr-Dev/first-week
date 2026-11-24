import { describe, expect, test } from 'vitest'
import { characters, lineFor, lines } from '../src/content/characters.js'
import { copy } from '../src/content/copy.js'
import { patterns, sites } from '../src/content/patterns.js'
import { projectFiles } from '../src/content/project/index.js'
import { stories } from '../src/content/stories.js'
import { applySite } from '../src/engine/mutate.js'
import { createRng } from '../src/engine/rng.js'
import { runInNode } from '../src/runner/nodeRun.js'

const ARABIC = /[؀-ۿ]/
const calm = { events: [] }
const burned = { events: [{ at: 600, type: 'explosion', missionId: 'm1' }] }

describe('القصص', () => {
  test.each(sites)('$id له قصة عربية من شخصية معروفة', ({ id }) => {
    const story = stories[id]
    expect(characters[story.from]).toBeTruthy()
    expect(story.subject).toMatch(ARABIC)
    expect(story.body).toMatch(ARABIC)
  })

  test.each(sites)('$id لا تكشف قصته الملف ولا الدالة ولا النمط', (site) => {
    const { subject, body } = stories[site.id]
    const functions = projectFiles[site.file].match(/(?<=function )\w+/g)
    for (const word of [site.file, site.file.replace('.js', ''), site.patternId, ...functions])
      expect(`${subject} ${body}`.toLowerCase()).not.toContain(word.toLowerCase())
  })

  test.each(sites.filter((s) => s.kind !== 'pr'))('كود «جرّب» في $id يعمل ولا يفضح الخطأ', async (site) => {
    const snippet = stories[site.id].startSnippet
    expect(snippet).toContain(`require('./`)
    const healthy = await runInNode({ files: projectFiles, snippet })
    const broken = await runInNode({ files: applySite(projectFiles, site).files, snippet })
    expect(healthy.status).toBe('done')
    expect(healthy.logs.length).toBeGreaterThan(0)
    expect(healthy.logs.join()).not.toMatch(/Uncaught|Unhandled/)
    expect(broken.logs).toEqual(healthy.logs)
  })
})

describe('التلميحات', () => {
  test.each(patterns)('$id: ثلاثة تلميحات عربية ودرس', ({ hints, lesson }) => {
    expect(hints).toHaveLength(3)
    for (const text of [...hints, lesson]) expect(text).toMatch(ARABIC)
  })

  test.each(sites)('لا تلميح يحوي حل $id', (site) => {
    const { hints } = patterns.find((p) => p.id === site.patternId)
    for (const hint of hints) {
      expect(hint).not.toContain(site.find.trim())
      expect(hint).not.toMatch(/await|\?\?|ledger\.has|\.\.\./)
    }
  })
})

describe('الشخصيات', () => {
  const used = Object.entries(lines).flatMap(([characterId, situations]) =>
    Object.entries(situations).map(([situation, pools]) => ({ characterId, situation, pools })),
  )

  test.each(used)('$characterId / $situation: ثلاث صيغ فريدة', ({ pools }) => {
    for (const pool of Object.values(pools)) {
      expect(new Set(pool).size).toBeGreaterThanOrEqual(3)
      for (const line of pool) expect(line).toMatch(ARABIC)
    }
  })

  test('كل المواقف المطلوبة مغطاة', () => {
    const situations = new Set(used.map((u) => u.situation))
    for (const s of ['greet', 'new-ticket', 'hint', 'good-outcome', 'explosion', 'bounced', 'rollback', 'review-false-marks', 'day-end'])
      expect(situations, s).toContain(s)
  })

  test.each(['salma', 'yassine'])('%s يتذكر الانفجار في new-ticket و day-end', (characterId) => {
    for (const situation of ['new-ticket', 'day-end']) {
      const sample = (world) =>
        new Set([...Array(40).keys()].map((i) => lineFor({ characterId, situation, world, rng: createRng(`${i}`) })))
      const before = sample(calm)
      for (const line of sample(burned)) expect(before).not.toContain(line)
    }
  })

  test('البذرة نفسها تعطي الجملة نفسها', () => {
    const say = () => lineFor({ characterId: 'salma', situation: 'greet', world: calm, rng: createRng('k') })
    expect(say()).toBe(say())
  })
})

test('لا نص فارغ في الواجهة', () => {
  const walk = (value, path) => {
    if (typeof value === 'function') return
    if (typeof value === 'string') return expect(value.trim(), path).not.toBe('')
    for (const [key, child] of Object.entries(value)) walk(child, `${path}.${key}`)
  }
  walk(copy, 'copy')
})
