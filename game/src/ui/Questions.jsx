import { characters } from '../content/characters.js'
import { copy } from '../content/copy.js'
import { COST } from '../world/rules.js'

/** A vague request: ask its sender one of three questions before guessing. */
export function Questions({ story, requested, disabled, onRequest }) {
  const { name } = characters[story.from]
  const left = story.questions.map((q, index) => ({ ...q, index })).filter((q) => !requested.includes(q.index))
  return (
    <div className="questions">
      {left.length > 0 && (
        <div className="questions__ask">
          <p>{copy.requestTitle(name)}</p>
          {left.map((q) => (
            <button key={q.index} className="button button--small" disabled={disabled} onClick={() => onRequest(q.index)}>
              {q.text} <span className="cost" aria-hidden="true">{copy.minutes(COST.REQUEST)}</span>
            </button>
          ))}
        </div>
      )}
      {requested.length > 0 && (
        <dl className="questions__answers" aria-label={copy.requestedTitle(name)}>
          {requested.map((index) => (
            <div key={index}>
              <dt>{story.questions[index].text}</dt>
              <dd>{story.questions[index].answer}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}
