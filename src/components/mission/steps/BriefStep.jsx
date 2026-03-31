// ══════════════════════════════════════════════════════════
// BriefStep.jsx
// ══════════════════════════════════════════════════════════
import ContextCard from "../ui/ContextCard"
import "./BriefStep.css"
import "../../../styles/shared.css"
import ConceptBox  from "../ui/ConceptBox"

export default function BriefStep({ mission, guidance, onNext }) {
  return (
    <div style={{ animation: "msSlideIn 0.4s ease" }}>

      <ContextCard context={mission.context} />

      {/* Stats row */}
      <div className="ms-stats-row">
        {[
          { icon: "⚡", label: "XP Reward",  val: `+${mission.rewardXP} XP`,      color: "#ffd700" },
          { icon: "⏱",  label: "Time Limit", val: mission.estimatedTime,            color: "#88aaff" },
          { icon: "🔧", label: "Tech Stack", val: (mission.techStack||[]).join(", "), color: "#88ffaa" },
          { icon: "👤", label: "Reviewer",   val: mission.reviewerRole || mission.reviewer, color: "#ffbb88" },
        ].map(s => (
          <div key={s.label} className="ms-stat-chip">
            <span className="ms-stat-chip__icon">{s.icon}</span>
            <div>
              <div className="ms-stat-chip__label">{s.label}</div>
              <div className="ms-stat-chip__val" style={{ color: s.color }}>{s.val}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Expected outcome */}
      <div className="ms-outcome">
        <div className="ms-outcome__label">Expected Outcome</div>
        <div className="ms-outcome__text">✓ {mission.expectedOutput || "Resolve the incident and pass all tests."}</div>
      </div>

      {guidance.showConceptExplainer && mission.concept && (
        <ConceptBox concept={mission.concept} />
      )}

      <div className="ms-btn-row ms-btn-row--center">
        <button className="ms-btn ms-btn--primary" onClick={onNext}>
          🔍  Begin Investigation
        </button>
      </div>
    </div>
  )
}