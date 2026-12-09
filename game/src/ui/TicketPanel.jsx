import { useState } from 'react'
import { characters } from '../content/characters.js'
import { copy } from '../content/copy.js'
import { COST, MAX_HINTS } from '../world/rules.js'
import { symptomReport } from './messages.js'
import { Questions } from './Questions.jsx'
import { Glossary, Rich } from './Rich.jsx'

/** The cost is decoration for the eye; the button's accessible name stays short. */
const Cost = ({ minutes }) => (
  <span className="cost" aria-hidden="true">{copy.minutes(minutes)}</span>
)

// The second half of a double click, or a held key, must not act (and cost) again.
const ignoreRepeatClick = (event) => {
  if (event.detail > 1) event.stopPropagation()
}
const ignoreHeldKey = (event) => {
  if (event.repeat && event.key === 'Enter') event.preventDefault()
}

function ExplosionNote({ cause }) {
  const report = cause?.type === 'symptom' ? symptomReport(cause.progress) : null
  return (
    <p className="problem" role="alert">
      💥 {copy.causeNote[cause?.type ?? 'symptom'](cause?.check)}
      {report && (
        <>
          {' '}
          <Rich text={report} />
        </>
      )}
    </p>
  )
}

function Closed({ mission, state, next, onNext }) {
  const isReview = mission.kind === 'pr'
  const title = {
    deployed: isReview ? copy.reviewedTitle : copy.deployedTitle,
    solved: copy.solvedTitle,
    'rolled-back': copy.rolledBackTitle,
  }[state.status]

  return (
    <div className="stamp-box">
      <p className="stamp" data-status={state.status}>{title}</p>
      {state.status === 'deployed' && <p>{copy.deployedBody}</p>}
      {next && (
        <button className="button button--primary" onClick={() => onNext(next.id)}>
          {copy.nextTicket(next.story.subject)}
        </button>
      )}
    </div>
  )
}

function ReviewActions({ busy, markCount, onReview }) {
  const [needMark, setNeedMark] = useState(false)
  return (
    <>
      <p className="muted">{copy.marked(markCount)}</p>
      <button
        className="button button--primary"
        disabled={busy}
        onClick={() => (markCount ? onReview('request-changes') : setNeedMark(true))}
      >
        {copy.requestChanges} <Cost minutes={COST.REVIEW} />
      </button>
      <button className="button" disabled={busy} onClick={() => onReview('approve')}>
        {copy.approve} <Cost minutes={COST.REVIEW} />
      </button>
      {needMark && !markCount && <p className="problem" role="alert">{copy.needMark}</p>}
    </>
  )
}

function CodeActions({ busy, runLabel, onRun, onDeploy }) {
  return (
    <>
      <button className="button" disabled={busy} onClick={onRun}>
        {runLabel} <Cost minutes={COST.RUN} />
      </button>
      <button className="button button--primary" disabled={busy} onClick={onDeploy}>
        {copy.deploy} <Cost minutes={COST.DEPLOY} />
      </button>
    </>
  )
}

export function TicketPanel(props) {
  const { mission, state, busy, onAsk, onRollback, onRequest } = props
  const { from, subject, body } = mission.story
  const open = state.status === 'open'
  const hints = mission.hints.slice(0, state.hintsUsed)

  return (
    <div className="ticket-panel" data-kind={mission.kind}>
      <div className="label">
        <p className="label__kind">{copy.kinds[mission.kind]}</p>
        <h2 className="label__subject">{subject}</h2>
        <p>{body}</p>
        <p className="label__from">
          <span aria-hidden="true">{characters[from].avatar}</span> {characters[from].name}
        </p>
        <div className="label__barcode" aria-hidden="true" />
      </div>

      {open && state.exploded && <ExplosionNote cause={state.cause} />}

      {mission.kind === 'vague' && (
        <Questions story={mission.story} requested={state.requested ?? []} disabled={busy || !open} onRequest={onRequest} />
      )}

      {open ? (
        <div className="actions" onClickCapture={ignoreRepeatClick} onKeyDownCapture={ignoreHeldKey}>
          {mission.kind === 'pr' ? <ReviewActions {...props} /> : <CodeActions {...props} />}
          <button className="button button--ask" disabled={busy || state.hintsUsed >= MAX_HINTS} onClick={onAsk}>
            {state.hintsUsed >= MAX_HINTS ? (
              copy.noMoreHints
            ) : (
              <>
                {copy.ask} <Cost minutes={COST.ASK} />
              </>
            )}
          </button>
          {mission.kind === 'incident' && (
            <div className="incident">
              <p>{copy.incidentNote}</p>
              <button className="button button--danger" disabled={busy} onClick={onRollback}>
                {copy.rollback} <Cost minutes={COST.ROLLBACK} />
              </button>
              <p className="muted">{copy.rollbackHelp}</p>
              <p className="muted">{copy.hotfixHelp}</p>
            </div>
          )}
        </div>
      ) : (
        <Closed {...props} />
      )}

      {hints.length > 0 && (
        <div className="hints">
          <h3 className="heading heading--small">{copy.hintsTitle}</h3>
          <ol>
            {hints.map((hint) => (
              <li key={hint}>
                <Rich text={hint} />
              </li>
            ))}
          </ol>
          <Glossary texts={hints} />
        </div>
      )}
    </div>
  )
}
