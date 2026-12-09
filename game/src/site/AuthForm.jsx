import { useEffect, useRef, useState } from 'react'
import { api } from '../account/api.js'
import { useSession } from '../account/session.js'
import { siteCopy } from './copy.js'
import { Link, go } from './router.jsx'

const WAKING_AFTER = 3000

export function AuthForm({ mode, lang }) {
  const t = siteCopy[lang]
  const { signIn } = useSession()
  const signup = mode === 'signup'
  const [pending, setPending] = useState(false)
  const [waking, setWaking] = useState(false)
  const [error, setError] = useState(null)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const submit = async (event) => {
    event.preventDefault()
    if (pending) return
    const form = Object.fromEntries(new FormData(event.currentTarget))
    setPending(true)
    setError(null)
    timer.current = setTimeout(() => setWaking(true), WAKING_AFTER)
    const result = await (signup ? api.signup(form) : api.login(form))
    clearTimeout(timer.current)
    setPending(false)
    setWaking(false)
    if (!result.ok) return setError(result.error === 'bad_token' ? 'offline' : result.error)
    signIn(result.data.token, result.data.user)
    go('/play')
  }

  return (
    <main className="auth">
      <h1>{signup ? t.signupTitle : t.loginTitle}</h1>
      <form className="auth__form" onSubmit={submit} noValidate={false}>
        <label>
          {t.email}
          <input name="email" type="email" autoComplete="email" required dir="ltr" />
        </label>
        {signup && (
          <label>
            {t.name}
            <input name="name" autoComplete="nickname" required maxLength={60} />
          </label>
        )}
        <label>
          {t.password}
          <input
            name="password"
            type="password"
            autoComplete={signup ? 'new-password' : 'current-password'}
            required
            minLength={signup ? 8 : undefined}
            dir="ltr"
          />
          {signup && <small className="muted">{t.passwordHint}</small>}
        </label>
        <button className="cta cta--primary" disabled={pending}>
          {signup ? t.submitSignup : t.submitLogin}
        </button>
        <div role="status" className="auth__status">
          {waking && <p className="muted">{t.waking}</p>}
          {error && <p className="auth__error">{t.errors[error] ?? t.errors.offline}</p>}
        </div>
      </form>
      <p className="auth__switch">
        {signup ? t.haveAccount : t.noAccount}{' '}
        <Link to={signup ? '/login' : '/signup'}>{signup ? t.loginTitle : t.signupTitle}</Link>
      </p>
    </main>
  )
}
