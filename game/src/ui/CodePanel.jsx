import { copy } from '../content/copy.js'
import { CodeEditor } from './CodeEditor.jsx'
import { SNIPPET } from './day.js'
import { ResultsPanel } from './ResultsPanel.jsx'

export function CodePanel({ missionKey, files, snippet, tab, onTab, onEdit, onRun, closed, busy, result }) {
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
