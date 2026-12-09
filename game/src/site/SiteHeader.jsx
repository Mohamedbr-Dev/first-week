import { siteCopy } from './copy.js'
import { Link } from './router.jsx'

export function SiteHeader({ lang, onLang, children }) {
  const t = siteCopy[lang]
  return (
    <header className="site-header">
      <Link to="/" className="site-header__brand">
        <img src="/favicon.svg" alt="" width="28" height="28" />
        {t.brand}
      </Link>
      <nav className="site-header__nav">
        {children}
        <button className="site-header__lang" lang={t.otherLangCode} onClick={() => onLang(t.otherLangCode)}>
          {t.otherLang}
        </button>
      </nav>
    </header>
  )
}
