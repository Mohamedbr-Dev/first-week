// ══════════════════════════════════════════════════════════
// TestStep.jsx
// ══════════════════════════════════════════════════════════
import { useState } from "react"
import "./TestStep.css"
import "../../../styles/shared.css"

export default function TestStep({ step, onNext }) {
  const [running, setRunning] = useState(false)
  const [passed,  setPassed]  = useState([])

  const runTests = () => {
    setRunning(true)
    setPassed([])
    step.tests.forEach((_, i) => {
      setTimeout(() => {
        setPassed(p => [...p, i])
        if (i === step.tests.length - 1) setRunning(false)
      }, (i + 1) * 380)
    })
  }

  const allPassed = passed.length === step.tests.length && step.tests.length > 0

  return (
    <div style={{ animation:"msSlideIn 0.4s ease" }}>

      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"1rem" }}>
        <div style={{
          fontFamily:"var(--font-head)", fontSize:"0.54rem",
          letterSpacing:"2.5px", color:"var(--gold)", textTransform:"uppercase",
        }}>
          Test Suite
        </div>
        {!running && !allPassed && (
          <button className="ms-btn ms-btn--secondary" onClick={runTests} style={{ padding:"7px 20px" }}>
            ▶  Run Tests
          </button>
        )}
        {running && (
          <span style={{
            fontFamily:"var(--font-mono)", fontSize:"0.7rem", color:"var(--text-dim)",
            animation:"msPulse 1s ease-in-out infinite",
          }}>
            running…
          </span>
        )}
      </div>

      <div className="ms-tests">
        {step.tests.map((test, i) => {
          const done = passed.includes(i)
          return (
            <div key={i} className={`ms-test-row ${done ? "ms-test-row--pass" : ""}`}>
              <div className={`ms-test-row__dot ${done ? "ms-test-row__dot--pass" : ""}`} />
              <span className={`ms-test-row__name ${done ? "ms-test-row__name--pass" : ""}`}>
                {done ? "✓ " : "○ "}{test.name}
              </span>
              <span className="ms-test-row__cat">{test.category}</span>
            </div>
          )
        })}
      </div>

      {allPassed && (
        <div className="ms-btn-row">
          <button className="ms-btn ms-btn--primary" onClick={onNext}>
            Deploy  🚀
          </button>
        </div>
      )}
    </div>
  )
}