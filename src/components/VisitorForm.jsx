import { useState, useEffect } from "react"
import { useAppContext } from "../state/AppContext"
import "./VisitorForm.css"

// ── Typewriter hook ──────────────────────────────────────────
function useTypewriter(text, speed = 38, startDelay = 0) {
  const [displayed, setDisplayed] = useState("")
  const [done, setDone] = useState(false)

  useEffect(() => {
    let timeout
    const start = setTimeout(() => {
      let i = 0
      const tick = () => {
        if (i <= text.length) {
          setDisplayed(text.slice(0, i))
          i++
          timeout = setTimeout(tick, speed)
        } else {
          setDone(true)
        }
      }
      tick()
    }, startDelay)
    return () => { clearTimeout(start); clearTimeout(timeout) }
  }, [text, speed, startDelay])

  return { displayed, done }
}

// ── Main component ───────────────────────────────────────────
export default function VisitorForm() {
  const { dispatch } = useAppContext()
  const [name,       setName]       = useState("")
  const [email,      setEmail]      = useState("")
  const [focused,    setFocused]    = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [visible,    setVisible]    = useState(false)

  const headline = useTypewriter("IDENTIFY YOURSELF, STRANGER.", 45, 400)
  const sub      = useTypewriter("Access to the Adventurers' Guild requires registration.", 22, 1600)

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100)
    return () => clearTimeout(t)
  }, [])

  function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim() || !email.trim()) return
    setSubmitting(true)
    setTimeout(() => {
      dispatch({ type: "REGISTER_VISITOR", payload: { name, email } })
    }, 600)
  }

  const canSubmit = name.trim().length > 0 && email.trim().length > 0

  return (
    <div className="vf-page">

      {/* Background layers */}
      <div className="vf-grid-bg" />
      <div className="vf-orb-top" />
      <div className="vf-orb-bottom" />
      <div className="vf-scanlines" />

      {/* Main card */}
      <div className={`vf-card ${visible ? "visible" : "hidden"}`}>

        {/* Divider */}
        <div className="vf-divider">
          <div className="vf-divider-line left" />
          <span className="vf-divider-label">GUILD REGISTRY</span>
          <div className="vf-divider-line right" />
        </div>

        {/* Headline */}
        <div className="vf-headline-wrap">
          <h1 className="vf-headline">
            {headline.displayed}
            {!headline.done && <span className="vf-cursor gold">▌</span>}
          </h1>
        </div>

        {/* Sub */}
        <div className="vf-sub-wrap">
          <p className="vf-sub">
            {sub.displayed}
            {headline.done && !sub.done && <span className="vf-cursor dimmed">▌</span>}
          </p>
        </div>

        {/* Form */}
        <div className="vf-form-box">

          {/* Name field */}
          <div className="vf-field">
            <label className={`vf-label ${focused === "name" ? "active" : ""}`}>
              {focused === "name" || name ? "► " : "  "}Adventurer Name
            </label>
            <input
              className={`vf-input ${name ? "has-value" : ""}`}
              type="text"
              placeholder="e.g. Elias the Debugger"
              value={name}
              onChange={e => setName(e.target.value)}
              onFocus={() => setFocused("name")}
              onBlur={() => setFocused(null)}
              required
              autoComplete="off"
            />
          </div>

          {/* Email field */}
          <div className="vf-field">
            <label className={`vf-label ${focused === "email" ? "active" : ""}`}>
              {focused === "email" || email ? "► " : "  "}Contact Rune (Email)
            </label>
            <input
              className={`vf-input ${email ? "has-value" : ""}`}
              type="email"
              placeholder="your@address.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onFocus={() => setFocused("email")}
              onBlur={() => setFocused(null)}
              required
              autoComplete="off"
            />
          </div>

          {/* Submit */}
          <button
            className={`vf-submit ${submitting ? "submitting" : ""}`}
            onClick={handleSubmit}
            disabled={!canSubmit || submitting}
          >
            {submitting ? "PROCESSING..." : "Request Entry"}
          </button>
        </div>

        {/* Note */}
        <div className="vf-note">
          <p>A qualification test awaits beyond this gate.</p>
        </div>

      </div>
    </div>
  )
}
