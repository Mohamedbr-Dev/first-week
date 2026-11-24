import { applySite } from './mutate.js'

const failed = (result) => result.checks.filter((check) => check.status === 'fail').map((check) => check.id)

/** A site may become a mission only if this returns no reasons. */
export async function checkSite(site, { files, visible, hidden, run }) {
  const reject = (...reasons) => ({ ok: false, reasons })

  const base = await run({ files, checks: [...visible, ...hidden] })
  if (base.status !== 'done' || failed(base).length) return reject(`base is not healthy: ${failed(base)}`)

  let broken
  try {
    broken = applySite(files, site).files
  } catch (error) {
    return reject(error.message)
  }

  const result = await run({ files: broken, checks: [...visible, ...hidden] })
  if (result.status !== 'done') return reject(`broken code ended with ${result.status}`)

  const failures = failed(result)
  const reasons = []
  if (!hidden.some((check) => failures.includes(check.id))) reasons.push('no-effect: no hidden check fails')
  if (!hidden.some((check) => check.id === site.symptomCheckId) || !failures.includes(site.symptomCheckId))
    reasons.push(`no-symptom: ${site.symptomCheckId} does not fail`)
  const visibleOutcome = visible.some((check) => failures.includes(check.id)) ? 'fail' : 'pass'
  if (visibleOutcome !== site.expectVisible)
    reasons.push(`visible checks ${visibleOutcome}, expected ${site.expectVisible}`)
  return { ok: reasons.length === 0, reasons }
}
