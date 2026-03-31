// ══════════════════════════════════════════════════════════
// ContextCard.jsx
// ══════════════════════════════════════════════════════════
import "./ContextCard.css"

export default function ContextCard({ context }) {
  if (!context) return null
  return (
    <div className="ms-context">
      <div className="ms-context__topbar">
        <span className="ms-context__system">{context.system}</span>
        {context.priority && (
          <span className={`ms-badge ms-badge--priority ms-priority--${context.priority}`}>
            {context.priority}
          </span>
        )}
      </div>

      <div className="ms-context__body">
        {context.incident && (
          <>
            <div className="ms-incident-label">Incident</div>
            <div className="ms-incident-title">{context.incident}</div>
          </>
        )}
        {context.impact && (
          <>
            <div className="ms-incident-label">Impact</div>
            <div className="ms-impact-text">{context.impact}</div>
          </>
        )}

        {context.npc && (
          <div className="ms-npc">
            <span className="ms-npc__avatar">{context.npc.avatar || "📜"}</span>
            <div>
              <div>
                <span className="ms-npc__name">{context.npc.name}</span>
                {context.npc.role && <span className="ms-npc__role">— {context.npc.role}</span>}
              </div>
              <p className="ms-npc__msg">{context.npc.message}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

