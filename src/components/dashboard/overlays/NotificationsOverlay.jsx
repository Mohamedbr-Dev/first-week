// overlays/NotificationsOverlay.jsx
import "./NotificationsOverlay.css"

const TYPE_META = {
  success: { color: "#4caf50", bg: "rgba(76,175,80,0.08)",  border: "rgba(76,175,80,0.2)",  icon: "✦" },
  warning: { color: "#ff9800", bg: "rgba(255,152,0,0.08)",  border: "rgba(255,152,0,0.2)",  icon: "⚠" },
  info:    { color: "#88aaff", bg: "rgba(100,150,255,0.08)", border: "rgba(100,150,255,0.2)", icon: "◈" },
}

const EMPTY_MESSAGES = [
  "The guildhall message board lies silent…",
  "No new missives from the outer realms today…",
  "The winds carry no whispers of quests at this hour…",
  "Parchment remains blank — the Guildmaster is quiet.",
]

function NotificationsOverlay({ notifications, onClose, unreadCount, mergedMissions, openMission }) {
  const emptyMsg = EMPTY_MESSAGES[Math.floor(Math.random() * EMPTY_MESSAGES.length)]

  const handleNotifClick = (notif) => {
    if (!notif.relatedMissionId) return
    const mission = mergedMissions.find(m => m.id === notif.relatedMissionId)
    if (mission && !["completed","failed","pending"].includes(mission.status)) {
      openMission(mission)
      onClose()
    }
  }

  return (
    <>
      <div className="notif-backdrop" onClick={onClose} />

      <div className="notif-panel">
        {/* Header */}
        <div className="notif-header">
          <div className="notif-header-left">
            <span className="notif-header-icon">🔔</span>
            <div>
              <div className="notif-header-title">Guild Notices</div>
              {unreadCount > 0 && (
                <div className="notif-header-badge">{unreadCount} unread</div>
              )}
            </div>
          </div>
          <button className="notif-close" onClick={onClose}>✕</button>
        </div>

        <div className="notif-divider" />

        {/* List */}
        <div className="notif-list">
          {notifications.length === 0 ? (
            <div className="notif-empty">
              <div className="notif-empty-icon">📜</div>
              <p>{emptyMsg}</p>
            </div>
          ) : (
            [...notifications].reverse().map(notif => {
              const meta      = TYPE_META[notif.type] || TYPE_META.info
              const clickable = !!notif.relatedMissionId
              const time      = new Date(notif.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })

              return (
                <div
                  key={notif.id}
                  className={`notif-item ${clickable ? "clickable" : ""} ${notif.read ? "read" : "unread"}`}
                  style={{
                    background: meta.bg,
                    borderColor: meta.border,
                    "--notif-color": meta.color,
                  }}
                  onClick={() => handleNotifClick(notif)}
                >
                  <div className="notif-item-icon" style={{ color: meta.color }}>
                    {meta.icon}
                  </div>
                  <div className="notif-item-body">
                    <p className="notif-item-msg">{notif.message}</p>
                    <div className="notif-item-footer">
                      <span className="notif-item-time">{time}</span>
                      {clickable && <span className="notif-item-link">→ View mission</span>}
                    </div>
                  </div>
                  {!notif.read && <div className="notif-unread-dot" />}
                </div>
              )
            })
          )}
        </div>
      </div>
    </>
  )
}

export default NotificationsOverlay