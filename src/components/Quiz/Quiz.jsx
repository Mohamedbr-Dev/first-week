// components/quiz/Quiz.jsx
import { useState } from "react"
import { useAppContext } from "../../state/AppContext"
import { quizQuestions } from "../../domain/models/QuizQuestions"
import QuestionCard from "./QuestionCard"
import "./Quiz.css"

function Quiz() {
  const { dispatch } = useAppContext()
  const [currentIndex,     setCurrentIndex]     = useState(0)
  const [selectedAnswers,  setSelectedAnswers]  = useState({})
  const [animKey,          setAnimKey]          = useState(0)

  const currentQuestion = quizQuestions[currentIndex]
  const progress        = ((currentIndex) / quizQuestions.length) * 100

  function handleAnswer(index) {
    const updatedAnswers = {
      ...selectedAnswers,
      [currentQuestion.id]: index,
    }
    setSelectedAnswers(updatedAnswers)

    const isLast = currentIndex === quizQuestions.length - 1

    if (isLast) {
      const formattedAnswers = quizQuestions.map(q => ({
        questionId: q.id,
        isCorrect: updatedAnswers[q.id] === q.correctIndex,
      }))
      dispatch({ type: "SUBMIT_QUIZ", payload: { answers: formattedAnswers } })
    } else {
      // Trigger re-animation on next question
      setTimeout(() => {
        setCurrentIndex(prev => prev + 1)
        setAnimKey(prev => prev + 1)
      }, 120)
    }
  }

  return (
    <div className="quiz-page">
      <div className="quiz-grid-bg" />
      <div className="quiz-orb top" />
      <div className="quiz-orb bottom-left" />
      <div className="quiz-scanlines" />

      <div className="quiz-wrapper">

        {/* Header */}
        <div className="quiz-header">
          <span className="quiz-header-label">Guild Qualification</span>
          <span className="quiz-counter">
            <span>{currentIndex + 1}</span> / {quizQuestions.length}
          </span>
        </div>

        {/* Progress bar */}
        <div className="quiz-progress-track">
          <div
            className="quiz-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Question — key forces re-mount + re-animation on change */}
        <div key={animKey}>
          <QuestionCard
            question={currentQuestion}
            currentIndex={currentIndex}
            total={quizQuestions.length}
            onAnswer={handleAnswer}
          />
        </div>

      </div>
    </div>
  )
}

export default Quiz