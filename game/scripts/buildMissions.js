// Quality gate: only sites that pass it reach the game.
import { mkdir, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'
import { checkSite } from '../src/engine/gate.js'
import { runInNode } from '../src/runner/nodeRun.js'

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' })
const [{ sites }, { projectFiles }, { visibleChecks, hiddenChecks }] = await Promise.all(
  ['patterns.js', 'project/index.js', 'checks.js'].map((file) => server.ssrLoadModule(`/src/content/${file}`)),
)
await server.close()

const ctx = { files: projectFiles, visible: visibleChecks, hidden: hiddenChecks, run: runInNode }
const siteIds = []
for (const site of sites) {
  const { ok, reasons } = await checkSite(site, ctx)
  if (ok) siteIds.push(site.id)
  else console.error(`✗ ${site.id}: ${reasons.join('; ')}`)
}
console.log(`missions: ${siteIds.length}/${sites.length}`)
if (siteIds.length !== sites.length) process.exit(1)

await mkdir('src/content/generated', { recursive: true })
await writeFile('src/content/generated/missions.json', `${JSON.stringify({ siteIds }, null, 2)}\n`)
