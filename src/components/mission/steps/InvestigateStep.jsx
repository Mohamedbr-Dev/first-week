// ══════════════════════════════════════════════════════════
// InvestigateStep.jsx
// ══════════════════════════════════════════════════════════
import { useState } from "react"
import "./InvestigateStep.css"
import "../../../styles/shared.css"
import "./../ui/LogViewer.css"

 
import LogViewer from "../ui/LogViewer"
 
export function InvestigateStep({ step, guidance, onNext }) {
  const [selected, setSelected] = useState(null)
  const [answered, setAnswered] = useState(false)
  const correctOpt = step.options.find(o => o.correct)
 
  const handleSelect = (opt) => {
    if (answered) return
    setSelected(opt.id)
    setAnswered(true)
  }
 
  return (
    <div style={{ animation: "msSlideIn 0.4s ease" }}>
      <LogViewer logs={step.logs} showLogAnalysis={guidance.showLogAnalysis} />
 
      <div className="ms-panel">
        <div className="ms-panel__header">
          <span className="ms-panel__label">🔎 Diagnosis</span>
        </div>
        <div className="ms-panel__body">
          <p className="ms-question-text">{step.question}</p>
 
          <div className="ms-options">
            {step.options.map(opt => {
              let cls = "ms-option"
              if (answered) {
                if (opt.correct)               cls += " ms-option--correct"
                else if (opt.id === selected)  cls += " ms-option--wrong"
              } else if (opt.id === selected)  cls += " ms-option--selected"
 
              return (
                <button
                  key={opt.id}
                  className={cls}
                  onClick={() => handleSelect(opt)}
                  disabled={answered}
                >
                  <span className="ms-option__key">[{opt.id.toUpperCase()}]</span>
                  {opt.text}
                  {answered && opt.correct && <span className="ms-option__check">✓</span>}
                  {answered && !opt.correct && opt.id === selected && <span className="ms-option__check">✗</span>}
                </button>
              )
            })}
          </div>
 
          {answered && (
            <div
              className="ms-answer-feedback"
              style={{
                background: selected === correctOpt?.id ? "rgba(76,175,80,0.06)" : "rgba(255,100,100,0.06)",
                border: `1px solid ${selected === correctOpt?.id ? "rgba(76,175,80,0.22)" : "rgba(255,100,100,0.22)"}`,
                color: selected === correctOpt?.id ? "#aaffaa" : "#ffaaaa",
              }}
            >
              {selected === correctOpt?.id
                ? "✓ Correct. Root cause identified — proceed to fix."
                : "✗ Not quite. The correct answer is highlighted. Continue anyway."}
            </div>
          )}
        </div>
      </div>
 
      {answered && (
        <div className="ms-btn-row">
          <button className="ms-btn ms-btn--blue" onClick={onNext}>
            Proceed to Fix →
          </button>
        </div>
      )}
    </div>
  )
}
 
export default InvestigateStep