import { useRef, useState } from 'react'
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

/** Download and open a save file: rarely needed, so tucked in a small menu. */
function SaveMenu({ busy, onExport, onImport }) {
  const menu = useRef(null)
  const close = () => menu.current?.removeAttribute('open')
  const pickFile = (event) => {
    const [file] = event.target.files
    event.target.value = ''
    close()
    if (file) onImport(file)
  }
  return (
    <details className="menu" ref={menu}>
      <summary className="chip">{copy.saveFile}</summary>
      <div className="menu__panel">
        <button
          className="menu__item"
          onClick={() => {
            close()
            onExport()
          }}
        >
          {copy.exportSave}
        </button>
        <label className="menu__item">
          {copy.importSave}
          <input type="file" accept="application/json,.json" className="visually-hidden" onChange={pickFile} aria-label={copy.importSave} disabled={busy} />
        </label>
      </div>
    </details>
  )
}

/**
 * `home` wraps the brand in a link to the site; `account` is what the site adds
 * (language, sign-in or profile).
 */
export function StatusBar({ world, busy, onEndDay, onExport, onImport, account, home: Home = 'div' }) {
  const [confirming, setConfirming] = useState(false)
  const working = world.phase === 'work'

  return (
    <header className="status">
      <Home className="status__brand">
        <span className="status__logo" aria-hidden="true">🦘</span>
        <span className="status__names">
          <span className="status__title">{copy.title}</span>
          <span className="status__company">
            {copy.company} · {copy.companyNote}
          </span>
        </span>
      </Home>

      <div className="status__time">
        <span className="status__day" data-testid="day">{copy.dayNames[world.week.day - 1]}</span>
        <time className="status__clock" data-testid="clock" aria-label={`${copy.clock} ${formatTime(world.minutes)}`}>
          {formatTime(world.minutes)}
        </time>
      </div>

      <div className="status__meters">
        <Meter label={copy.trust} value={world.trust} tone="trust" />
        <Meter label={copy.satisfaction} value={world.satisfaction} tone="satisfaction" />
      </div>

      <div className="status__actions">
        {account}
        <SaveMenu busy={busy} onExport={onExport} onImport={onImport} />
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
