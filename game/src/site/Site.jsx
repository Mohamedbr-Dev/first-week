import { useEffect } from 'react'
import { session, useSession } from '../account/session.js'
import { useSync } from '../account/useSync.js'
import { copy } from '../content/copy.js'
import { setLocale } from '../content/locale.js'
import { App } from '../ui/App.jsx'
import { AuthForm } from './AuthForm.jsx'
import { ChooseSave } from './ChooseSave.jsx'
import { siteCopy } from './copy.js'
import { Landing } from './Landing.jsx'
import { dirOf, useLang } from './lang.js'
import { Me } from './Me.jsx'
import { Link, replace, useRoute } from './router.jsx'
import { SiteHeader } from './SiteHeader.jsx'

/** The game's brand doubles as the way back to the site. */
function GameHome({ className, children }) {
  return (
    <Link to="/" className={className} aria-label={`${copy.title} · ${copy.account.home}`}>
      {children}
    </Link>
  )
}

/** Shown in the game's status bar: language, then who is signed in or a way to sign in. */
function GameAccount({ user, failing, lang, onLang }) {
  const t = siteCopy[lang]
  return (
    <>
      {user && failing && (
        <span className="sync-note" role="status" data-testid="not-synced">
          {copy.account.notSynced}
        </span>
      )}
      <button className="chip" lang={t.otherLangCode} onClick={() => onLang(t.otherLangCode)}>
        {t.otherLang}
      </button>
      {user ? (
        <Link to="/me" className="chip chip--user" data-testid="account-name" title={copy.account.profile}>
          {user.name}
        </Link>
      ) : (
        <Link to="/login" className="chip chip--cta">{copy.account.logIn}</Link>
      )}
    </>
  )
}

export function Site() {
  const [route] = useRoute()
  const [lang, setLang] = useLang()
  const { user, token, signOut } = useSession()
  const sync = useSync({ token, signOut })
  const pageLang = lang
  const t = siteCopy[pageLang]
  // The game reads its text from the active locale while it renders.
  setLocale(lang)

  useEffect(() => {
    session.start()
  }, [])

  // Leaving the game sends what is still waiting.
  const { flush } = sync
  useEffect(() => {
    if (route !== 'play') flush()
  }, [route, flush])

  useEffect(() => {
    document.documentElement.lang = pageLang
    document.documentElement.dir = dirOf(pageLang)
    const page = { login: t.loginTitle, signup: t.signupTitle, me: t.meTitle }[route]
    document.title = page ? `${page} · ${t.brand}` : route === 'play' ? t.brand : `${t.brand} · ${t.tagline}`
  }, [pageLang, route, t])

  // Pages that make no sense in the current state send the player on.
  const away = route === 'me' && !user ? '/login' : (route === 'login' || route === 'signup') && user ? '/me' : null
  useEffect(() => {
    if (away) replace(away)
  }, [away])

  if (sync.choice)
    return (
      <div className="site">
        <ChooseSave lang={pageLang} choice={sync.choice} onChoose={sync.choose} />
      </div>
    )
  if (route === 'play')
    return (
      <App
        key={`${sync.gameKey}-${lang}`}
        account={<GameAccount user={user} failing={sync.failing} lang={lang} onLang={setLang} />}
        home={GameHome}
        onSaved={sync.onSaved}
      />
    )
  if (away) return null

  const nav = user ? (
    <Link to="/me" className="site-header__cta">{t.me}</Link>
  ) : (
    <>
      <Link to="/login">{t.logIn}</Link>
      <Link to="/signup" className="site-header__cta">{t.signUp}</Link>
    </>
  )

  if (route === 'landing') return <Landing lang={lang} onLang={setLang} nav={nav} signedIn={Boolean(user)} />

  return (
    <div className="site">
      <SiteHeader lang={lang} onLang={setLang}>
        {nav}
      </SiteHeader>
      {route === 'me' ? <Me lang={lang} /> : <AuthForm key={route} mode={route} lang={lang} />}
    </div>
  )
}
