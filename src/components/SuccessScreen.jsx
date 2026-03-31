import { useEffect, useState } from "react"
import { useAppContext } from "../state/AppContext"
import AdventurerCard from "./AdventurerCard"
import "./AdventurerCard.css"

const COUNTDOWN_SECONDS = 5

function SuccessScreen() {
  const { state, dispatch } = useAppContext()
  const [seconds, setSeconds] = useState(COUNTDOWN_SECONDS)

  // dispatch عند وصول seconds إلى 0 — خارج الـ render cycle
  useEffect(() => {
    if (seconds === 0) {
      dispatch({ type: "ENTER_DASHBOARD" })
    }
  }, [seconds, dispatch])

  useEffect(() => {
    const ticker = setInterval(() => {
      setSeconds(s => (s <= 1 ? 0 : s - 1))
    }, 1000)

    return () => clearInterval(ticker)
  }, [])

  return (
    <div className="success-page">
      <div className="success-grid-bg" />
      <div className="success-orb gold" />
      <div className="success-orb purple" />
      <div className="success-scanlines" />

      {/* Top content */}
      <div className="success-top">

        <div className="success-badge">⚔️</div>

        <div className="success-divider">
          <div className="success-divider-line left" />
          <span className="success-divider-label">ACCESS GRANTED</span>
          <div className="success-divider-line right" />
        </div>

        <h2 className="success-title">Welcome to the Guild</h2>
        <p className="success-subtitle">
          The council has reviewed your petition and found it worthy.<br />
          Your adventurer card has been issued.
        </p>
      </div>

      {/* Card — shifted down to avoid overlapping title text */}
      <AdventurerCard
        adventurer={state.adventurer}
        wrapperStyle={{ alignItems: "flex-end", paddingBottom: "18vh" }}
      />

      {/* Redirect notice */}
      <div className="success-redirect">
        <p>
          Entering guildhall in {seconds}s
          <span className="success-redirect-dot"> ▌</span>
        </p>
      </div>
    </div>
  )
}

export default SuccessScreen