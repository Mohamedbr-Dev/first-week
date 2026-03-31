// layers/MyMissionsLayer.jsx
import { useAppContext } from "../../../state/AppContext"
import { MISSION_STATUS, ACTIONS } from "../../../state/initialState"
import "./MyMissionsLayer.css"


const STATUS_META = {
  [MISSION_STATUS.PENDING]:   { label: "Awaiting Judgment",  color: "#e8a030", icon: "⏳" },
  [MISSION_STATUS.APPROVED]:  { label: "Approved",           color: "#4caf50", icon: "✦" },
  [MISSION_STATUS.STARTED]:   { label: "In Progress",        color: "#ffd700", icon: "⚔" },
  [MISSION_STATUS.COMPLETED]: { label: "Completed",          color: "#88aaff", icon: "✓" },
  [MISSION_STATUS.REJECTED]:  { label: "Rejected",           color: "#ff6666", icon: "✕" },
  [MISSION_STATUS.CANCELED]:  { label: "Canceled",           color: "#888",    icon: "—" },
  [MISSION_STATUS.FAILED]:    { label: "Failed",             color: "#ff4444", icon: "✗" },
}

function MyMissionsLayer({ onMissionClick, onClose, mergedMissions = [] }) {
  const { state, dispatch } = useAppContext()
  const userMissions = state.missions

  // دمج state (status) مع البيانات الكاملة من missions.js
  const fullMissions = userMissions.map(m => {
    const full = mergedMissions.find(fm => fm.id === m.id)
    return full ? { ...full, ...m } : m
  })

  const handleStart = (e, mission) => {
    e.stopPropagation()
    dispatch({ type: ACTIONS.START_MISSION, payload: mission.id })
    dispatch({
      type: "ADD_NOTIFICATION",
      payload: {
        id: Date.now() + Math.random(),
        type: "success",
        message: "The journey begins… May your code be swift and your bugs few.",
        createdAt: Date.now(),
        read: false,
        relatedMissionId: mission.id,
      },
    })
    setTimeout(() => {
      dispatch({ type: "ENTER_MISSION", payload: mission.id })
    }, 1800)
  }

  const handleCancel = (e, mission) => {
    e.stopPropagation()
    if (window.confirm("Are you sure you want to cancel this quest?")) {
      dispatch({ type: ACTIONS.CANCEL_MISSION, payload: { missionId: mission.id, title: mission.title } })
    }
  }

  return (
    <>
      <div className="mml-backdrop" onClick={onClose} />

      <div className="mml-panel">
        {/* Header */}
        <div className="mml-header">
          <div className="mml-header-left">
            <span className="mml-header-icon">📜</span>
            <div>
              <div className="mml-header-title">My Quests</div>
              <div className="mml-header-sub">{fullMissions.length} mission{fullMissions.length !== 1 ? "s" : ""} on record</div>
            </div>
          </div>
          <button className="mml-close" onClick={onClose}>✕</button>
        </div>

        <div className="mml-divider" />

        {/* Content */}
        <div className="mml-list">
          {fullMissions.length === 0 && (
            <div className="mml-empty">
              <div className="mml-empty-icon">⚔</div>
              <p>No quests accepted yet…</p>
              <small>The guild awaits your courage.</small>
            </div>
          )}

          {fullMissions.map((m, index) => {
            const meta      = STATUS_META[m.status] || { label: m.status, color: "#888", icon: "?" }
            const isPending   = m.status === MISSION_STATUS.PENDING
            const isApproved  = m.status === MISSION_STATUS.APPROVED
            const isStarted   = m.status === MISSION_STATUS.STARTED
            const isRejected  = m.status === MISSION_STATUS.REJECTED
            const isCompleted = m.status === MISSION_STATUS.COMPLETED
            const inactive    = isPending || isRejected || isCompleted

            return (
              <div
                key={`${m.id}-${index}`}
                className={`mml-item ${isStarted ? "started" : ""} ${isApproved ? "approved" : ""} ${inactive ? "inactive" : ""}`}
                onClick={() => !inactive && onMissionClick(m)}
              >
                {/* Status dot */}
                <div className="mml-item-dot" style={{ background: meta.color, boxShadow: `0 0 8px ${meta.color}66` }}>
                  {meta.icon}
                </div>

                <div className="mml-item-body">
                  <div className="mml-item-title">{m.title}</div>
                  <div className="mml-item-meta">
                    <span style={{ color: meta.color }}>{meta.label}</span>
                    {m.rewardXP && <span className="mml-item-xp">✦ {m.rewardXP} XP</span>}
                  </div>

                  {isApproved && (
                    <div className="mml-item-actions">
                      <button className="mml-btn green" onClick={e => handleStart(e, m)}>
                        ⚔ Begin Quest
                      </button>
                    </div>
                  )}

                  {isStarted && (
                    <div className="mml-item-actions">
                      <button className="mml-btn blue" onClick={e => handleStart(e, m)}>
                        ↩ Resume Quest
                      </button>
                      <button className="mml-btn red" onClick={e => handleCancel(e, m)}>
                        ✕ Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}

export default MyMissionsLayer