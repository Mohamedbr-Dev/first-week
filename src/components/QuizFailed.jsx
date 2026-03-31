// components/quiz/QuizFailed.jsx
import { useAppContext } from "../state/AppContext"
import "./Quiz/Quiz.css"

const REJECTION_MESSAGES = [
  "The elders have deliberated… your current knowledge does not yet suffice for this undertaking.",
  "A scribe has noted: this guild requires greater mastery. Return when your skills have grown.",
  "The council finds your answers wanting. Seek further study to prove yourself worthy.",
  "The scroll is returned unmarked. Your understanding must deepen before the gates may open.",
]

function QuizFailed({ quizResult }) {
  const { dispatch } = useAppContext()

  const verdict = REJECTION_MESSAGES[
    Math.floor(Math.random() * REJECTION_MESSAGES.length)
  ]

  const total   = quizResult?.total   ?? "—"
  const correct = quizResult?.correct ?? "—"
  const score   = quizResult?.score   != null
    ? `${Math.round(quizResult.score)}%`
    : "—"

  function handleRetry() {
    dispatch({ type: "REGISTER_VISITOR", payload: { name: "", email: "" } })
  }

  return (
    <div className="qf-page">
      <div className="quiz-grid-bg" />
      <div className="quiz-orb top"         style={{ background: "radial-gradient(circle, rgba(180,40,40,0.06) 0%, transparent 70%)" }} />
      <div className="qf-orb-red" />
      <div className="quiz-scanlines" />

      <div className="qf-wrapper">

        {/* Seal */}
        <div className="qf-seal">✕</div>

        {/* Divider */}
        <div className="qf-divider">
          <div className="qf-divider-line left" />
          <span className="qf-divider-label">ACCESS DENIED</span>
          <div className="qf-divider-line right" />
        </div>

        {/* Title */}
        <h2 className="qf-title">Qualification Failed</h2>
        <p className="qf-subtitle">
          You did not meet the guild's standards.<br />
          Study well and present yourself again.
        </p>

        {/* Stats */}
        <div className="qf-stats">
          <div className="qf-stat">
            <div className="qf-stat-value red">{score}</div>
            <div className="qf-stat-label">Score</div>
          </div>
          <div className="qf-stat">
            <div className="qf-stat-value gold">{correct}</div>
            <div className="qf-stat-label">Correct</div>
          </div>
          <div className="qf-stat">
            <div className="qf-stat-value dim">{total}</div>
            <div className="qf-stat-label">Total</div>
          </div>
        </div>

        {/* Retry */}
        <button className="qf-retry-btn" onClick={handleRetry}>
          ↩ Attempt Again
        </button>

        {/* Verdict */}
        <div className="qf-verdict">
          <p>"{verdict}"</p>
        </div>

      </div>
    </div>
  )
}

export default QuizFailed