// ══════════════════════════════════════════════════════════
// MissionTopBar.jsx
// ══════════════════════════════════════════════════════════
import { PRIORITY_COLOR } from "./ui/missionConstants"
import "./MissionTopBar.css"

export default function MissionTopBar({ mission, adventurerRank, onReturn }) {
  const priority = mission.context?.priority
  return (
    <div className="ms-topbar">
      <button className="ms-topbar__back" onClick={onReturn}>
        ← Guildhall
      </button>

      <div className="ms-topbar__center">
        <div className="ms-topbar__title">{mission.title}</div>
        {mission.context?.system && (
          <div className="ms-topbar__system">{mission.context.system}</div>
        )}
      </div>

      <div className="ms-topbar__badges">
        <span className="ms-badge">Rank {adventurerRank}</span>
        {priority && (
          <span className={`ms-badge ms-badge--priority ms-priority--${priority}`}>
            {priority}
          </span>
        )}
        <span className="ms-badge">{mission.category}</span>
      </div>
    </div>
  )
}