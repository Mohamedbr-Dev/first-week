// overlays/MissionOverlay.jsx
import { motion } from "framer-motion"
import { useState } from "react"
import { useAppContext } from "../../../state/AppContext"
import { ACTIONS, MISSION_STATUS } from "../../../state/initialState"
import "./MissionOverlay.css"

const CATEGORY_ICONS = {
  Backend:      "⚙",
  Frontend:     "🎨",
  DevOps:       "🔧",
  Security:     "🛡",
  AI:           "✦",
  Architecture: "🏛",
  Default:      "📜",
}

const RANK_COLORS = {
  F: "#888888",
  E: "#3a9e4a",
  D: "#2186e0",
  C: "#8e24aa",
  B: "#e08020",
  A: "#e03030",
  S: "#c8a000",
}

function MissionOverlay({ mission, adventurer, onClose, canAcceptMission }) {
  const { dispatch } = useAppContext()
  const [showWaiting, setShowWaiting] = useState(false)

  const canRequest     = canAcceptMission ? canAcceptMission(adventurer, mission) : false
  const alreadyRequested = [
    MISSION_STATUS.PENDING,
    MISSION_STATUS.APPROVED,
    MISSION_STATUS.STARTED,
  ].includes(mission.status)

  const handleRequest = () => {
    if (!canRequest || alreadyRequested) return
    setShowWaiting(true)
    dispatch({ type: ACTIONS.REQUEST_MISSION, payload: mission })
    setTimeout(() => { setShowWaiting(false); onClose() }, 2200)
  }

  const catIcon   = CATEGORY_ICONS[mission.category] || CATEGORY_ICONS.Default
  const rank      = mission.requiredRank || mission.minRank || "F"
  const rankColor = RANK_COLORS[rank] || "#888"
  const priority  = mission.context?.priority || "MEDIUM"
  const npc       = mission.context?.npc
  const system    = mission.context?.system
  const impact    = mission.context?.impact
  const signature = mission.reviewer || mission.signature

  return (
    <motion.div
      className="mo-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="mo-scroll"
        style={{ "--rank-color": rankColor }}
        initial={{ opacity: 0, scale: 0.9, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 12 }}
        transition={{ type: "spring", damping: 24, stiffness: 320 }}
        onClick={e => e.stopPropagation()}
      >
        {/* شريط الرتبة العلوي */}
        <div className="mo-rank-banner" />

        <div className="mo-body">

          {/* ── Header: الختم + الفئة + إغلاق ── */}
          <div className="mo-header">
            <div className="mo-seal-area">
              <div className="mo-seal">{catIcon}</div>
              <div className="mo-category-info">
                <span className="mo-guild-stamp">Adventurers' Guild — Official Quest</span>
                <span className="mo-category-name">{mission.category}</span>
              </div>
            </div>
            <button className="mo-close-btn" onClick={onClose}>✕</button>
          </div>

          {/* ── Title ── */}
          <h2 className="mo-title">{mission.title}</h2>

          {/* ── System + Priority bar ── */}
          {(system || priority) && (
            <div className="mo-system">
              {system && <span className="mo-system-name">{system}</span>}
              <span className={`mo-system-priority priority-${priority}`}>{priority}</span>
            </div>
          )}

          {/* ── NPC Message ── */}
          {npc && (
            <div className="mo-npc">
              <span className="mo-npc-avatar">{npc.avatar || "📜"}</span>
              <div className="mo-npc-content">
                <div className="mo-npc-header">
                  <span className="mo-npc-name">{npc.name}</span>
                  {npc.role && <span className="mo-npc-role">— {npc.role}</span>}
                </div>
                <p className="mo-npc-message">{npc.message}</p>
              </div>
            </div>
          )}

          <div className="mo-divider">
            <div className="mo-divider-line" />
            <span className="mo-divider-ornament">✦ ✦ ✦</span>
            <div className="mo-divider-line" />
          </div>

          {/* ── Description ── */}
          {mission.description && (
            <p className="mo-description">{mission.description}</p>
          )}

          {/* ── Impact ── */}
          {impact && (
            <div className="mo-impact">
              <span className="mo-impact-icon">⚠</span>
              <span className="mo-impact-text">{impact}</span>
            </div>
          )}

          {/* ── Stats ── */}
          <div className="mo-stats">
            <div className="mo-stat">
              <div className="mo-stat-label">Required Rank</div>
              <div className="mo-stat-value rank-val">{rank}</div>
            </div>
            <div className="mo-stat">
              <div className="mo-stat-label">Reward</div>
              <div className="mo-stat-value gold">✦ {mission.rewardXP} XP</div>
            </div>
            <div className="mo-stat">
              <div className="mo-stat-label">Time Limit</div>
              <div className="mo-stat-value">{mission.estimatedTime || "—"}</div>
            </div>
            <div className="mo-stat">
              <div className="mo-stat-label">Reviewer</div>
              <div className="mo-stat-value">{mission.reviewerRole || mission.reviewer || "—"}</div>
            </div>
          </div>

          {/* ── Tech Stack ── */}
          {(mission.techStack || []).length > 0 && (
            <div className="mo-tech">
              {mission.techStack.map(t => (
                <span key={t} className="mo-tech-tag">{t}</span>
              ))}
            </div>
          )}

          {/* ── Expected Outcome ── */}
          {mission.expectedOutput && (
            <div className="mo-expected">
              <div className="mo-expected-label">Expected Outcome</div>
              <p className="mo-expected-text">{mission.expectedOutput}</p>
            </div>
          )}

          <div className="mo-divider">
            <div className="mo-divider-line" />
            <span className="mo-divider-ornament">✦</span>
            <div className="mo-divider-line" />
          </div>

          {/* ── Signature ── */}
          {signature && (
            <div className="mo-signature-row">
              <span className="mo-signature-label">Authorized by</span>
              <span className="mo-signature-name">{signature}</span>
            </div>
          )}

          {/* ── Actions ── */}
          <div className="mo-actions">
            {!alreadyRequested ? (
              <button
                className={`mo-btn primary ${!canRequest ? "disabled" : ""}`}
                onClick={handleRequest}
                disabled={!canRequest}
              >
                {canRequest
                  ? "📜  Accept Quest"
                  : `Requires Rank ${rank}`}
              </button>
            ) : (
              <div className="mo-already-requested">
                ⏳ Already requested — awaiting the guild's judgment
              </div>
            )}
            <button className="mo-btn secondary" onClick={onClose}>
              Close
            </button>
          </div>

        </div>{/* /mo-body */}

        {/* Toast */}
        {showWaiting && (
          <div className="mo-waiting-toast">
            ⏳ Petition sent — the scribes will review it shortly…
          </div>
        )}

      </motion.div>
    </motion.div>
  )
}

export default MissionOverlay