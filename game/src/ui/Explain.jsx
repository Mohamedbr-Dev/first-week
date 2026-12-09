import { copy } from '../content/copy.js'
import { explainable, explanations } from '../content/explanations.js'
import { COST } from '../world/rules.js'

/** Ask the senior what a function in this file is for, before guessing. */
export function Explain({ source, explained, disabled, onExplain }) {
  const names = explainable(source)
  if (!names.length) return null
  const asked = names.filter((fn) => explained.includes(fn))
  const left = names.filter((fn) => !explained.includes(fn))
  return (
    <div className="explain">
      {left.length > 0 && (
        <p className="explain__ask">
          {copy.explainTitle}{' '}
          {left.map((fn) => (
            <button key={fn} className="button button--small" disabled={disabled} onClick={() => onExplain(fn)}>
              <code dir="ltr" lang="en">{fn}</code>{' '}
              <span className="cost" aria-hidden="true">{copy.minutes(COST.EXPLAIN)}</span>
            </button>
          ))}
        </p>
      )}
      {asked.length > 0 && (
        <dl className="explain__answers" aria-label={copy.explainedTitle}>
          {asked.map((fn) => (
            <div key={fn}>
              <dt><code dir="ltr" lang="en">{fn}</code></dt>
              <dd>{explanations[fn]}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}
