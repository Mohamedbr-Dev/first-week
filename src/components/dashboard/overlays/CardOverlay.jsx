// CardOverlay.jsx – use this style
function CardOverlay({ mission, adventurer, onClose }) {
  return (
    <div className="mission-overlay">
      <h2>{mission?.title || "Mission"}</h2>
      {/* ... rest of your overlay content ... */}
      <button onClick={onClose}>Close</button>
    </div>
  )
}

export default CardOverlay     // ← add this line (or replace existing export)