// components/quiz/QuestionCard.jsx

const OPTION_KEYS = ["A", "B", "C", "D", "E", "F"]

function QuestionCard({ question, currentIndex, total, onAnswer }) {
  return (
    <div className="quiz-card">

      <div className="quiz-question-meta">
        QUALIFICATION TEST
      </div>

      <h3 className="quiz-question-text">
        {question.question}
      </h3>

      <div className="quiz-options">
        {question.options.map((option, index) => (
          <button
            key={index}
            className="quiz-option"
            onClick={() => onAnswer(index)}
          >
            <span className="quiz-option-key">
              [{OPTION_KEYS[index] || index + 1}]
            </span>
            {option}
          </button>
        ))}
      </div>

    </div>
  )
}

export default QuestionCard