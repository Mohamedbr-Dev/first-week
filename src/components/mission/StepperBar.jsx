// ══════════════════════════════════════════════════════════
// StepperBar.jsx
// ══════════════════════════════════════════════════════════
import { STEPS, STEP_META } from "./ui/missionConstants"
import "./StepperBar.css"

export default function StepperBar({ currentStep, completedSteps }) {
  return (
    <div className="ms-stepper">
      {STEPS.map((step, i) => {
        const meta     = STEP_META[step]
        const isDone   = completedSteps.includes(step)
        const isActive = currentStep === step
        return (
          <div key={step} style={{ display:"flex", alignItems:"center", flex: i < STEPS.length-1 ? 1 : 0 }}>
            <div className="ms-step">
              <div className={`ms-step__circle ${isDone ? "ms-step__circle--done" : isActive ? "ms-step__circle--active" : ""}`}>
                {isDone ? "✓" : meta.icon}
              </div>
              <span className={`ms-step__label ${isDone ? "ms-step__label--done" : isActive ? "ms-step__label--active" : ""}`}>
                {meta.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`ms-step__line ${isDone ? "ms-step__line--done" : ""}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}