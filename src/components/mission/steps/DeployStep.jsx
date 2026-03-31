// ══════════════════════════════════════════════════════════
// DeployStep.jsx
// ══════════════════════════════════════════════════════════
import { useState, useEffect } from "react"
import "./DeployStep.css"
import "../../../styles/shared.css"

export default function DeployStep({ step, mission, onComplete }) {
  const [deployed, setDeployed] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setDeployed(true), 500)
    return () => clearTimeout(t)
  }, [])

  const review = step.codeReview

  return (
    <div style={{ animation:"msSlideIn 0.4s ease" }}>

      {/* Code Review */}
      {review && deployed && (
        <div className="ms-review" style={{ animation:"msSlideIn 0.4s ease" }}>
          <div className="ms-review__header">
            <span
              className="ms-review__verdict"
              style={{ color: review.verdict === "APPROVED" ? "#4caf50" : "#ff6666" }}
            >
              {review.verdict === "APPROVED" ? "✓ APPROVED" : "✗ CHANGES REQUESTED"}
            </span>
            <span className="ms-review__by">by {review.reviewer}</span>
          </div>
          <div className="ms-review__comments">
            {review.comments.map((c, i) => (
              <div key={i} className="ms-review__comment">
                <span className="ms-review__comment-icon">
                  {c.type === "positive" ? "✓" : "→"}
                </span>
                <span style={{ color: c.type === "positive" ? "#aaffaa" : "#ffdd88" }}>
                  {c.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Production Impact */}
      {deployed && (
        <div className="ms-impact" style={{ animation:"msSlideIn 0.5s ease" }}>
          <div className="ms-impact__label">Production Impact</div>
          <p className="ms-impact__text">{step.impact}</p>
        </div>
      )}

      {/* Reward bar */}
      {deployed && (
        <div className="ms-reward-bar" style={{ animation:"msSlideIn 0.6s ease" }}>
          <div>
            <div className="ms-reward__xp">+{mission.rewardXP} XP</div>
            <div className="ms-reward__label">Mission Complete</div>
          </div>
          <button className="ms-btn ms-btn--primary" onClick={onComplete}>
            ← Return to Guildhall
          </button>
        </div>
      )}
    </div>
  )
}