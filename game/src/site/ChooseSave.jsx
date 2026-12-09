import { siteCopy } from './copy.js'

/** Two different saves: the player picks which week to keep. */
export function ChooseSave({ lang, choice, onChoose }) {
  const t = siteCopy[lang]
  const dayOf = (world) => t.dayNames[world.week.day - 1]
  return (
    <main className="auth" role="dialog" aria-labelledby="choose-title">
      <h1 id="choose-title">{t.chooseTitle}</h1>
      <div className="auth__form">
        <p>{t.chooseText}</p>
        <button className="cta cta--primary" onClick={() => onChoose('remote')}>
          {t.fromAccount(dayOf(choice.remote))}
        </button>
        <button className="cta" onClick={() => onChoose('local')}>
          {t.fromDevice(dayOf(choice.local))}
        </button>
        <p className="muted">{t.chooseNote}</p>
      </div>
    </main>
  )
}
