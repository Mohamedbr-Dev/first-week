import { useState } from 'react'
import { copy } from '../content/copy.js'
import { formatTime } from './day.js'

function Meter({ label, value, tone }) {
  return (
    <div className={`meter meter--${tone}`}>
      <span className="meter__label">
        {label} <b>{value}</b>
      </span>
      <div className="meter__track" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
        <div className="meter__fill" style={{ inlineSize: `${value}%` }} />
      </div>
    </div>
  )
}

export function StatusBar({ world, busy, onEndDay, onExport, onImport, account }) {
  const [confirming, setConfirming] = useState(false)
  const working = world.phase === 'work'

  const pickFile = (event) => {
    const [file] = event.target.files
    event.target.value = ''
    if (file) onImport(file)
  }

  return (
    <header className="status">
      <div className="status__brand">
        <span className="status__logo" aria-hidden="true">🦘</span>
        <span className="status__company">{copy.company}</span>
      </div>

      <span className="status__day" data-testid="day">{copy.dayNames[world.week.day - 1]}</span>
      <time className="status__clock" data-testid="clock" aria-label={`${copy.clock} ${formatTime(world.minutes)}`}>
        {formatTime(world.minutes)}
      </time>

      <div className="status__meters">
        <Meter label={copy.trust} value={world.trust} tone="trust" />
        <Meter label={copy.satisfaction} value={world.satisfaction} tone="satisfaction" />
      </div>

      <div className="status__actions">
        {account}
        <button className="link" onClick={onExport}>{copy.exportSave}</button>
        <label className="link">
          {copy.importSave}
          <input type="file" accept="application/json,.json" className="visually-hidden" onChange={pickFile} aria-label={copy.importSave} disabled={busy} />
        </label>
        {working && !confirming && (
          <button className="button button--quiet" disabled={busy} onClick={() => setConfirming(true)}>
            {copy.endDay}
          </button>
        )}
      </div>

      {working && confirming && (
        <div className="confirm" role="alertdialog" aria-label={copy.endDay}>
          <p>{copy.confirmEndDay}</p>
          <button
            className="button button--danger"
            autoFocus
            onClick={() => {
              setConfirming(false)
              onEndDay()
            }}
          >
            {copy.yes}
          </button>
          <button className="button button--quiet" onClick={() => setConfirming(false)}>
            {copy.cancel}
          </button>
        </div>
      )}
    </header>
  )
}
