import "./AdventurerCrest.css"

function AdventurerCrest({ adventurer, ranks }) {
  if (!adventurer) return null

  const xp          = adventurer.xp   || 0
  const currentRank = adventurer.rank || "F"

  const rankKeys    = Object.keys(ranks)
  const currentIdx  = rankKeys.indexOf(currentRank)
  const nextRankKey = currentIdx < rankKeys.length - 1 ? rankKeys[currentIdx + 1] : null
  const nextRank    = nextRankKey ? ranks[nextRankKey] : null

  let progressPct = 100
  let xpToNext    = null

  if (nextRank) {
    const min   = ranks[currentRank].minXP
    const max   = nextRank.minXP
    progressPct = Math.min(100, ((xp - min) / (max - min)) * 100)
    xpToNext    = max - xp
  }

  const readyForPromo = progressPct >= 100 && !!nextRank

  return (
    <div className="ac-wrap">

      {/* ── Rank Circle ───────────────────────────────────── */}
      <div className={`ac-circle ${readyForPromo ? "ac-circle--ready" : ""}`}>
        <span className="ac-rank">{currentRank}</span>
        {readyForPromo && <span className="ac-pulse-ring" />}
      </div>

      {/* ── Stats ─────────────────────────────────────────── */}
      <div className="ac-stats">

        <div className="ac-name">{adventurer.name}</div>

        {/* XP numbers */}
        <div className="ac-xp-line">
          <span className="ac-xp-cur">XP: {xp}</span>
          {nextRank && <span className="ac-xp-max">/ {nextRank.minXP}</span>}
        </div>

        {/* Progress bar */}
        <div className="ac-bar-track">
          <div className="ac-bar-fill" style={{ width: `${progressPct}%` }} />
        </div>

        {/* Sub-label */}
        <div className="ac-sub">
          {readyForPromo
            ? "✦ Ready for promotion!"
            : nextRank
              ? `${xpToNext} XP → ${nextRank.name}`
              : "✦ MAX RANK"
          }
        </div>

      </div>
    </div>
  )
}

export default AdventurerCrest