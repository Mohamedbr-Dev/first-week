import { diffLines } from 'diff'
import { useMemo } from 'react'
import { copy } from '../content/copy.js'
import { Explain } from './Explain.jsx'

/** Rows of a unified diff. Removed rows have no line number: they cannot be marked. */
function rowsOf(before, after) {
  let line = 0
  return diffLines(before, after).flatMap(({ value, added, removed }) =>
    value
      .replace(/\n$/, '')
      .split('\n')
      .map((text) => ({ text, type: added ? 'added' : removed ? 'removed' : 'same', line: removed ? null : ++line })),
  )
}

const SIGN = { added: '+', removed: '−', same: ' ' }

export function ReviewPanel({ mission, source, marks, onToggle, disabled, busy, explained, onExplain }) {
  const rows = useMemo(() => rowsOf(mission.prBefore, source), [mission.prBefore, source])

  return (
    <>
      <p className="review__help">{copy.reviewHelp}</p>
      <p className="review__file" dir="ltr">{mission.prFile}</p>
      <Explain source={source} explained={explained} disabled={disabled || busy} onExplain={onExplain} />
      <div className="review" dir="ltr">
        {rows.map((row, index) => {
          const content = (
            <>
              <span className="review__number">{row.line ?? ''}</span>
              <span className="review__sign" aria-hidden="true">{SIGN[row.type]}</span>
              <span className="review__text">{row.text || ' '}</span>
            </>
          )
          if (row.line === null)
            return (
              <div key={index} className="review__row" data-type="removed" aria-label={`${copy.removedLine}: ${row.text}`}>
                {content}
              </div>
            )
          return (
            <button
              key={index}
              className="review__row"
              data-type={row.type}
              aria-pressed={marks.includes(row.line)}
              aria-label={`${copy.markLine(row.line)}${row.type === 'added' ? ` (${copy.addedLine})` : ''}: ${row.text}`}
              disabled={disabled}
              onClick={() => onToggle(row.line)}
            >
              {content}
            </button>
          )
        })}
      </div>
    </>
  )
}
