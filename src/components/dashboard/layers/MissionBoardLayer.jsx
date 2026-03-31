import { useState, useCallback } from "react";
import { MISSION_STATUS } from "../../../state/initialState";
import "./MissionBoardLayer.css";

const RANK_COLORS = {
  F: "#aaaaaa", E: "#4caf50", D: "#42a5f5",
  C: "#ab47bc",  B: "#ffa726", A: "#ef5350", S: "#ffd700",
};

// لون الـ pin حسب الـ rank
const PIN_GRADIENTS = {
  F: "radial-gradient(circle at 35% 35%, #9e9e9e, #424242)",
  E: "radial-gradient(circle at 35% 35%, #66bb6a, #2e7d32)",
  D: "radial-gradient(circle at 35% 35%, #64b5f6, #1565c0)",
  C: "radial-gradient(circle at 35% 35%, #ce93d8, #6a1b9a)",
  B: "radial-gradient(circle at 35% 35%, #ffb74d, #e65100)",
  A: "radial-gradient(circle at 35% 35%, #ef9a9a, #b71c1c)",
  S: "radial-gradient(circle at 35% 35%, #ffd700, #b8860b)",
};

// حجم النوتة حسب الـ rank — S أكبر، F أصغر
const RANK_SCALE = {
  F: 0.90, E: 0.93, D: 0.96,
  C: 1.00, B: 1.03, A: 1.06, S: 1.09,
};

// 42 موقع يغطي اللوحة كاملة — 6 صفوف × 7 أعمدة مع scatter
const NOTE_SLOTS = [
  { x:   1.0, y:   5.2, rot:  -6 }, // M1  — صف1 عمود1
  { x:  25.0, y:   5.7, rot:   4 }, // M2  — صف1 عمود2
  { x:  52.0, y:   5.5, rot:  -3 }, // M3  — صف1 عمود3
  { x:  76.0, y:   6.5, rot:   6 }, // M4  — صف1 عمود4
  { x:   8.0, y:  34.0, rot:   5 }, // M5  — صف2 عمود1
  { x:  34.0, y:  31.0, rot:  -7 }, // M6  — صف2 عمود2
  { x:  59.0, y:  36.0, rot:   3 }, // M7  — صف2 عمود3
  { x:  82.0, y:  32.0, rot:  -5 }, // M8  — صف2 عمود4
  { x:   2.0, y:  63.0, rot:  -4 }, // M9  — صف3 عمود1
  { x:  27.0, y:  61.0, rot:   6 }, // M10 — صف3 عمود2
  { x:  54.0, y:  65.0, rot:  -5 }, // M11 — صف3 عمود3
  { x:  79.0, y:  62.0, rot:   4 }, // M12 — صف3 عمود4
];

// rotation ثابت لكل موقع


function MissionNote({ mission, index, onClick, zoomed }) {
  const [clickCount, setClickCount] = useState(0);

  const isPending  = mission.status === MISSION_STATUS.PENDING;
  const isStarted  = mission.status === MISSION_STATUS.STARTED;
  const rank       = mission.minRank || mission.requiredRank || "F";
  const slot       = NOTE_SLOTS[index % NOTE_SLOTS.length];
  const rot        = slot.rot ?? ((index * 41) % 14) - 7;
  const scale      = RANK_SCALE[rank] || 1.0;
  const rankColor  = RANK_COLORS[rank] || RANK_COLORS.F;
  const pinGrad    = PIN_GRADIENTS[rank] || PIN_GRADIENTS.F;

  const handleClick = (e) => {
    e.stopPropagation();
    if (isPending) return;
    const next = clickCount + 1;
    setClickCount(next);
    if (next >= 2) {
      onClick(mission);
      setClickCount(0);
    } else {
      setTimeout(() => setClickCount(0), 2500);
    }
  };

  return (
    <div
      className={[
        "mbl-note",
        isPending        ? "mbl-note--pending"  : "",
        isStarted        ? "mbl-note--started"  : "",
        clickCount === 1 ? "mbl-note--preview"  : "",
        zoomed           ? "mbl-note--in"       : "",
      ].filter(Boolean).join(" ")}
      style={{
        left:        `${slot.x}%`,
        top:         `${slot.y}%`,
        "--rot":     `${rot}deg`,
        "--scale":   scale,
        "--rank-color": rankColor,
        "--pin-grad":   pinGrad,
        "--i":       index,
      }}
      onClick={handleClick}
      title={isPending ? "Rank too low" : mission.title}
    >
      {/* Pin — لون حسب الـ rank */}
      <div className="mbl-note__pin" />

      {/* Rank badge — واضح في الأعلى 
      <div className="mbl-note__rank-badge">
        <span className="mbl-note__rank-letter">{rank}</span>
      </div>*/}

      {/* Title */}
      <div className="mbl-note__title">{mission.title}</div>

      {/* XP */}
      <div className="mbl-note__xp">✦ {mission.rewardXP} XP</div>

      {/* Status tags */}
      {isPending && <div className="mbl-note__tag mbl-note__tag--pending">LOCKED</div>}
      {isStarted && <div className="mbl-note__tag mbl-note__tag--active">ACTIVE</div>}

      {/* Double-click hint */}
      {clickCount === 1 && !isPending && (
        <div className="mbl-note__hint">tap again</div>
      )}
    </div>
  );
}

function MissionBoardLayer({ onMissionClick, missions }) {
  const [zoomed, setZoomed] = useState(false);

  const zoomIn  = useCallback(() => setZoomed(true), []);
  const zoomOut = useCallback((e) => { e?.stopPropagation(); setZoomed(false); }, []);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`mbl-backdrop ${zoomed ? "mbl-backdrop--on" : ""}`}
        onClick={zoomOut}
      />

      {/* wall1 — اللوحة المائلة */}
      <div
        className={`mbl-wall1 ${zoomed ? "mbl-wall1--exit" : ""}`}
        onClick={zoomIn}
      >
        <img src="/images/wall1.png" alt="Mission Board" className="mbl-wall1__img" draggable={false} />
        {!zoomed && (
          <div className="mbl-wall1__cta">
            <span className="mbl-wall1__cta-icon">📋</span>
            <span className="mbl-wall1__cta-text">View Missions</span>
          </div>
        )}
      </div>

      {/* wall2 — اللوحة الكاملة */}
      <div className={`mbl-wall2 ${zoomed ? "mbl-wall2--on" : ""}`}>
        <img src="/images/wall2.png" alt="Mission Board Full" className="mbl-wall2__img" draggable={false} />

        <div className="mbl-notes-area">
          {missions.map((m, i) => (
            <MissionNote
              key={m.id}
              mission={m}
              index={i}
              onClick={onMissionClick}
              zoomed={zoomed}
            />
          ))}
        </div>

        <button className="mbl-back-btn" onClick={zoomOut}>
          ← Step Back
        </button>
      </div>
    </>
  );
}

export default MissionBoardLayer;