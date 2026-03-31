import { RANK_THEMES } from "../domain/models/RankTheme"
import "./AdventurerCard.css"

const RANK_AVATARS = {
  F: "⚔️", E: "🛡️", D: "🗡️", C: "🔮", B: "🏹", A: "⚡", S: "👑"
}

function AdventurerCard({ adventurer, wrapperStyle }) {
  if (!adventurer) return null

  const theme   = RANK_THEMES[adventurer.rank] || RANK_THEMES["F"]
  const avatar  = RANK_AVATARS[adventurer.rank] || "⚔️"
  const cardId  = `ADV-${String(adventurer.id || Date.now()).slice(-6).toUpperCase()}`
  const year    = new Date().getFullYear()

  return (
    <div className="adventurer-card-wrapper" style={wrapperStyle}>
      <div
        className="adventurer-card"
        style={{
          background: `linear-gradient(140deg, ${theme.primary} 0%, ${theme.accent} 100%)`,
          boxShadow: `
            0 0 0 1px rgba(255,255,255,0.1),
            0 20px 60px rgba(0,0,0,0.6),
            0 0 80px ${theme.accent}44
          `,
        }}
      >
        {/* Scanline sweep */}
        <div className="card-scanline" />

        <div className="card-inner">

          {/* ── Header ── */}
          <div className="card-header">
            <div>
              <div className="card-guild-label">Adventurers' Guild</div>
              <div className="card-guild-title">Official Member Card</div>
            </div>
            <div className="card-id-badge">
              ID: {cardId}<br />
              LVL {adventurer.level ?? 1}
            </div>
          </div>

          {/* ── Body ── */}
          <div className="card-body">
            <div className="card-avatar">{avatar}</div>

            <div className="card-info">
              <div className="card-name">{adventurer.name}</div>
              <div className="card-sub">Guild Member · Active</div>
              <div className="card-stats">
                <div className="card-stat">
                  <div className="card-stat-value">{adventurer.xp ?? 0}</div>
                  <div className="card-stat-label">XP</div>
                </div>
                <div className="card-stat">
                  <div className="card-stat-value">{adventurer.level ?? 1}</div>
                  <div className="card-stat-label">Level</div>
                </div>
              </div>
            </div>

            <div className="card-rank-block">
              <div
                className="card-rank-circle"
                style={{ borderColor: `${theme.accent}66`, boxShadow: `0 0 16px ${theme.accent}44` }}
              >
                <span className="card-rank-letter">{adventurer.rank}</span>
              </div>
              <span className="card-rank-label">Rank</span>
            </div>
          </div>

          {/* ── Footer ── */}
          <div className="card-footer">
            <div className="card-chip">
              <div className="card-chip-block" />
              <div className="card-chip-block" />
              <div className="card-chip-block" />
            </div>
            <div className="card-signature">{adventurer.name}</div>
            <div className="card-validity">VALID {year}–{year + 1}</div>
          </div>

        </div>
      </div>
    </div>
  )
}

export default AdventurerCard