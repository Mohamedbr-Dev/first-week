import { copy } from '../content/copy.js'
import { explainable, explanations } from '../content/explanations.js'
import { COST } from '../world/rules.js'
import { CodeEditor } from './CodeEditor.jsx'
import { SNIPPET } from './day.js'
import { ResultsPanel } from './ResultsPanel.jsx'

/** Ask the senior what a function in this file is for, before guessing. */
function Explain({ source, explained, disabled, onExplain }) {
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

export function CodePanel(props) {
  const { missionKey, files, snippet, tab, onTab, onEdit, onRun, closed, busy, result } = props
  const names = [...Object.keys(files), SNIPPET]
  const title = (file) => (file === SNIPPET ? copy.snippetTab : file)

  return (
    <>
      <div className="files" role="tablist" aria-label={copy.fileList} dir="ltr">
        {names.map((file) => (
          <button
            key={file}
            role="tab"
            aria-selected={file === tab}
            className={`files__tab ${file === SNIPPET ? 'files__tab--snippet' : ''}`}
            onClick={() => onTab(file)}
          >
            {title(file)}
          </button>
        ))}
      </div>
      {closed && <p className="readonly">{copy.readOnly}</p>}
      {tab !== SNIPPET && (
        <Explain source={files[tab]} explained={props.explained} disabled={closed || busy} onExplain={props.onExplain} />
      )}
      <CodeEditor
        docKey={`${missionKey}:${tab}`}
        label={copy.editorLabel(title(tab))}
        value={tab === SNIPPET ? snippet : files[tab]}
        onChange={(source) => onEdit(tab, source)}
        onRun={onRun}
        readOnly={closed || busy}
      />
      <ResultsPanel result={result} busy={busy} />
    </>
  )
}
