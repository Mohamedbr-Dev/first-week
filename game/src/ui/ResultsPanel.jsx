import { copy } from '../content/copy.js'
import { Rich } from './Rich.jsx'

function Problem({ run }) {
  if (run.status === 'syntax-error')
    return (
      <>
        <p className="problem">{copy.syntaxError(run.syntax.file, run.syntax.line)}</p>
        <code className="problem__detail" dir="ltr">{run.syntax.message}</code>
      </>
    )
  return <p className="problem"><Rich text={run.status === 'timeout' ? copy.timeout : copy.crash} /></p>
}

function Checks({ checks }) {
  return (
    <>
      {checks.every((c) => c.status === 'pass') && <p className="all-passed">{copy.allPassed}</p>}
      <ul className="checks">
        {checks.map(({ id, name, status, message }) => (
          <li key={id} className={`check check--${status}`}>
            <span className="check__mark">{status === 'pass' ? `✓ ${copy.passed}` : `✗ ${copy.failed}`}</span>
            <span>{name}</span>
            {message && <code dir="ltr">{message}</code>}
          </li>
        ))}
      </ul>
    </>
  )
}

export function ResultsPanel({ result, busy }) {
  const run = result?.run
  const logs = run?.logs ?? []
  const showOutput = logs.length > 0 || (result?.source === 'snippet' && run.status === 'done')

  return (
    <div className="results" role="status" aria-label={copy.results}>
      <h2 className="heading">{busy ? copy.running : copy.results}</h2>
      {!result && !busy && <p className="muted">{copy.noResults}</p>}
      {run && run.status !== 'done' && (
        <div className="problem-box">
          {result.source === 'deploy' && <p>{copy.deployBlocked}</p>}
          <Problem run={run} />
          <p className="muted">{copy.free}</p>
        </div>
      )}
      {result?.source === 'checks' && run.status === 'done' && <Checks checks={run.checks} />}
      {showOutput && (
        <>
          <h3 className="heading heading--small">{copy.output}</h3>
          <pre className="output" data-testid="output" dir="ltr">
            {logs.length ? logs.join('\n') : copy.noOutput}
          </pre>
        </>
      )}
    </div>
  )
}
