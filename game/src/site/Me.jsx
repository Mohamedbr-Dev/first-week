import { useSession } from '../account/session.js'
import { loadWorld } from '../world/save.js'
import { siteCopy } from './copy.js'
import { Link, go } from './router.jsx'

function readWorld() {
  try {
    return loadWorld(window.localStorage).world
  } catch {
    return null
  }
}

export function Me({ lang, currentWorld = readWorld }) {
  const t = siteCopy[lang]
  const { user, signOut } = useSession()
  if (!user) return null
  const world = currentWorld()
  const past = world?.week.past ?? []

  return (
    <main className="me">
      <h1>{t.meTitle}</h1>
      <section className="me__card">
        <p className="me__name">{user.name}</p>
        <p className="muted" dir="ltr">{user.email}</p>
      </section>

      <section className="me__card">
        {world ? (
          <p>
            {t.today}: <b data-testid="me-day">{t.dayNames[world.week.day - 1]}</b>
          </p>
        ) : (
          <p>{t.noSave}</p>
        )}
        <h2>{t.pastTitle}</h2>
        {past.length === 0 ? (
          <p className="muted">{t.noPast}</p>
        ) : (
          <table className="me__days">
            <thead>
              <tr>
                <th scope="col">{t.day}</th>
                <th scope="col">{t.saved}</th>
                <th scope="col">{t.broken}</th>
                <th scope="col">{t.unfinished}</th>
              </tr>
            </thead>
            <tbody>
              {past.map((day, index) => (
                <tr key={index} data-testid="me-past-day">
                  <th scope="row">{t.dayNames[index] ?? index + 1}</th>
                  <td>{day.saved.length}</td>
                  <td>{day.broken.length}</td>
                  <td>{day.unfinished.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <div className="me__actions">
        <Link to="/play" className="cta cta--primary">
          {t.playOn}
        </Link>
        <button
          className="cta"
          onClick={() => {
            signOut()
            go('/')
          }}
        >
          {t.signOut}
        </button>
      </div>
    </main>
  )
}
