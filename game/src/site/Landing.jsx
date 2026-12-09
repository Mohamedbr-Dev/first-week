import { useEffect } from 'react'
import { API_URL } from '../account/config.js'
import { GITHUB_URL, siteCopy } from './copy.js'
import { Link } from './router.jsx'
import { SiteHeader } from './SiteHeader.jsx'

export function Landing({ lang, onLang, nav, signedIn }) {
  const t = siteCopy[lang]

  // The free server sleeps when idle: wake it while the visitor reads.
  useEffect(() => {
    fetch(`${API_URL}/api/health`).catch(() => {})
  }, [])

  return (
    <div className="site">
      <SiteHeader lang={lang} onLang={onLang}>
        {nav}
      </SiteHeader>
      <main>
        <section className="hero">
          <p className="hero__tag">{t.tagline}</p>
          <h1 className="hero__title">{t.brand}</h1>
          <p className="hero__lead">{t.lead}</p>
          <div className="hero__actions">
            <Link to="/play" className="cta cta--primary">
              {t.tryNow}
            </Link>
            <Link to={signedIn ? '/me' : '/signup'} className="cta">
              {signedIn ? t.me : t.signUp}
            </Link>
          </div>
          <p className="muted">{t.noAccountNote}</p>
        </section>

        <section className="band" aria-labelledby="learn">
          <h2 id="learn">{t.learnTitle}</h2>
          <ul className="cards">
            {t.learn.map((item) => (
              <li key={item.title} className="card-item">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="band" aria-labelledby="shots">
          <h2 id="shots">{t.shotsTitle}</h2>
          <div className="shots">
            {t.shots.map((shot) => (
              <figure key={shot.src}>
                <img src={shot.src} alt={shot.alt} loading="lazy" />
                <figcaption>{shot.alt}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="band" aria-labelledby="how">
          <h2 id="how">{t.howTitle}</h2>
          <ul className="cards cards--three">
            {t.how.map((item) => (
              <li key={item.title} className="card-item">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="band band--last" aria-labelledby="built">
          <h2 id="built">{t.builtTitle}</h2>
          <p>{t.built}</p>
          <Link to="/play" className="cta cta--primary">
            {t.tryNow}
          </Link>
        </section>
      </main>
      <footer className="site-footer">
        <a href={GITHUB_URL} target="_blank" rel="noreferrer">
          {t.source}
        </a>
      </footer>
    </div>
  )
}
