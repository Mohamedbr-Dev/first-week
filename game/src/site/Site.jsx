import { useEffect } from 'react'
import { App } from '../ui/App.jsx'
import { siteCopy } from './copy.js'
import { Landing } from './Landing.jsx'
import { dirOf, useLang } from './lang.js'
import { Link, useRoute } from './router.jsx'

export function Site() {
  const [route] = useRoute()
  const [lang, setLang] = useLang()
  // The game is Arabic whatever the site language.
  const pageLang = route === 'play' ? 'ar' : lang
  const t = siteCopy[pageLang]

  useEffect(() => {
    document.documentElement.lang = pageLang
    document.documentElement.dir = dirOf(pageLang)
    document.title = route === 'play' ? t.brand : `${t.brand} · ${t.tagline}`
  }, [pageLang, route, t])

  if (route === 'play') return <App />

  const nav = (
    <>
      <Link to="/login">{t.logIn}</Link>
      <Link to="/signup" className="site-header__cta">
        {t.signUp}
      </Link>
    </>
  )
  return <Landing lang={lang} onLang={setLang} nav={nav} />
}
