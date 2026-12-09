import { useState } from 'react'

export const LANG_KEY = 'first-week/lang'
const LANGS = ['ar', 'en']

/** The stored choice if valid; else Arabic for an Arabic browser, English for any other. */
export function pickLang(stored, navigatorLanguage) {
  if (LANGS.includes(stored)) return stored
  if (!navigatorLanguage) return 'ar'
  return navigatorLanguage.toLowerCase().startsWith('ar') ? 'ar' : 'en'
}

function read() {
  try {
    return localStorage.getItem(LANG_KEY)
  } catch {
    return null
  }
}

export function useLang() {
  const [lang, setLang] = useState(() => pickLang(read(), navigator.language))
  const choose = (next) => {
    try {
      localStorage.setItem(LANG_KEY, next)
    } catch {
      // Not remembered; the choice still holds for this visit.
    }
    setLang(next)
  }
  return [lang, choose]
}

export const dirOf = (lang) => (lang === 'ar' ? 'rtl' : 'ltr')
