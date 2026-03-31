// ══════════════════════════════════════════════════════════
// FixStep.jsx
// ══════════════════════════════════════════════════════════
import { useState } from "react"
import "./FixStep.css"
import "../../../styles/shared.css"
import { getHint } from "../../../data/missions"

// ── Syntax highlight ─────────────────────────────────────
function hl(code) {
  return code
    .replace(/\/\/.*/g,  m => `<span style="color:#4a5568">${m}</span>`)
    .replace(/#[^\n]*/g, m => `<span style="color:#4a5568">${m}</span>`)
    .replace(
      /\b(function|const|let|var|async|await|return|if|try|catch|new|throw|import|export|from|def|class|type|interface)\b/g,
      m => `<span style="color:#e06c75">${m}</span>`
    )
    .replace(/\b(true|false|null|undefined|None|True|False)\b/g,
      m => `<span style="color:#61afef">${m}</span>`)
    .replace(/'[^']*'|"[^"]*"|`[^`]*`/g,
      m => `<span style="color:#98c379">${m}</span>`)
}

// ── HintsPanel ───────────────────────────────────────────
function HintsPanel({ blanks, guidance, adventurerRank }) {
  const [openHint, setOpenHint] = useState(null)

  return (
    <div>
      <div style={{
        fontFamily: "var(--font-head)",
        fontSize: "0.52rem",
        letterSpacing: "2.5px",
        color: "var(--gold)",
        textTransform: "uppercase",
        marginBottom: "10px",
      }}>
        Blanks
      </div>
      <div className="ms-hints">
        {blanks.map((blank, i) => {
          const hint = getHint(blank, adventurerRank)
          const showHintBtn = guidance.showHints && hint
          return (
            <div key={blank.id} className="ms-hint-card">
              <div className="ms-hint-card__header">
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <span className="ms-hint-card__num">#{i+1}</span>
                  <span className="ms-hint-card__label">{blank.label}</span>
                </div>
                {showHintBtn && (
                  <button className="ms-hint-btn" onClick={() => setOpenHint(openHint===i ? null : i)}>
                    {openHint===i ? "Hide" : "Hint"}
                  </button>
                )}
              </div>
              {showHintBtn && openHint===i && (
                <div className="ms-hint-body">💡 {hint}</div>
              )}
              {!guidance.showHints && (
                <div className="ms-no-hint">No hints at your rank.</div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── FixStep ──────────────────────────────────────────────
export default function FixStep({ step, guidance, adventurerRank, onNext }) {
  const [answers,   setAnswers]   = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)

  const allFilled = step.blanks.every(b => (answers[b.id]||"").trim() !== "")

  const handleSubmit = () => {
    setSubmitted(true)
    const correct = step.blanks.every(b => {
      const ans = (answers[b.id]||"").trim().toLowerCase()
      return b.correct.some(c => c.toLowerCase() === ans)
    })
    setIsCorrect(correct)
    if (correct) setTimeout(() => onNext(), 700)
  }

  const codeParts    = step.brokenCode.split(/\[BLANK_\d+\]/)
  const blankMatches = [...step.brokenCode.matchAll(/\[BLANK_(\d+)\]/g)]

  return (
    <div className="ms-fix-layout">

      {/* ── Code Editor ── */}
      <div>
        <div className="ms-editor">
          <div className="ms-editor__chrome">
            <div style={{ width:8, height:8, borderRadius:"50%", background:"#ff5f56" }} />
            <div style={{ width:8, height:8, borderRadius:"50%", background:"#ffbd2e" }} />
            <div style={{ width:8, height:8, borderRadius:"50%", background:"#27c93f" }} />
            <span style={{ marginLeft:8, fontFamily:"var(--font-mono)", fontSize:"0.65rem", color:"#444" }}>
              mission_fix.js
            </span>
            {guidance.highlightBlanks && (
              <span className="ms-editor__badge">✦ Blanks highlighted</span>
            )}
          </div>

          <div className="ms-editor__body">
            <pre>
              {codeParts.map((part, i) => {
                const bm    = blankMatches[i]
                const blank = bm ? step.blanks[parseInt(bm[1])-1] : null
                const val   = blank ? (answers[blank.id]||"") : ""
                const hasVal = val.trim() !== ""
                const isWrong = submitted && blank && !blank.correct.some(
                  c => c.toLowerCase() === val.trim().toLowerCase()
                )
                return (
                  <span key={i}>
                    <span style={{ color:"#abb2bf" }} dangerouslySetInnerHTML={{ __html: hl(part) }} />
                    {blank && (
                      <input
                        className="ms-blank-input"
                        value={val}
                        onChange={e => { setAnswers(p=>({...p,[blank.id]:e.target.value})); setSubmitted(false) }}
                        placeholder={blank.placeholder}
                        style={{
                          background: isWrong  ? "rgba(255,80,80,0.12)"
                                    : hasVal   ? "rgba(76,175,80,0.1)"
                                    : guidance.highlightBlanks ? "rgba(200,160,32,0.1)"
                                    : "rgba(255,255,255,0.05)",
                          border: isWrong  ? "1px solid rgba(255,80,80,0.4)"
                                : hasVal   ? "1px solid rgba(76,175,80,0.35)"
                                : guidance.highlightBlanks ? "1px dashed rgba(200,160,32,0.4)"
                                : "1px dashed rgba(255,255,255,0.15)",
                          color: hasVal ? "#aaffaa" : "#c8a020",
                        }}
                      />
                    )}
                  </span>
                )
              })}
            </pre>
          </div>
        </div>

        <div style={{ display:"flex", alignItems:"center", gap:12, marginTop:"0.75rem" }}>
          <button
            className="ms-btn ms-btn--green"
            onClick={handleSubmit}
            disabled={!allFilled}
            style={{ padding:"10px 28px" }}
          >
            ✓  Submit Fix
          </button>
          {submitted && !isCorrect && (
            <span style={{ fontFamily:"var(--font-head)", fontSize:"0.58rem", letterSpacing:"1.5px", color:"#ff7777" }}>
              ✗ SOME ANSWERS INCORRECT
            </span>
          )}
        </div>
      </div>

      {/* ── Hints ── */}
      <HintsPanel blanks={step.blanks} guidance={guidance} adventurerRank={adventurerRank} />
    </div>
  )
}