// layers/UILayer.jsx
import "./UILayer.css"

function UILayer({ onCardClick, onMyMissionsClick }) {
  return (
    <div className="ui-layer">

      {/* Guild seal decoration */}
      <div className="ui-guild-seal">
        <div className="ui-seal-inner">⚔</div>
      </div>

      <button className="ui-btn" onClick={onCardClick}>
        <span className="ui-btn-icon">🪪</span>
        <span className="ui-btn-text">Adventurer Card</span>
        <span className="ui-btn-arrow">›</span>
      </button>

      <button className="ui-btn" onClick={onMyMissionsClick}>
        <span className="ui-btn-icon">📜</span>
        <span className="ui-btn-text">My Quests</span>
        <span className="ui-btn-arrow">›</span>
      </button>

    </div>
  )
}

export default UILayer