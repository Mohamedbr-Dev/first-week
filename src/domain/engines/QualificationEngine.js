// Qualification Engine
// Responsible for evaluating quiz answers

const PASSING_SCORE = 3   // يجب الإجابة الصحيحة على 3 من 5 للنجاح

export function evaluateQuiz(answers) {
  /*
    answers expected format:
    [
      { questionId: 1, isCorrect: true },
      { questionId: 2, isCorrect: false },
      ...
    ]
  */

  if (!Array.isArray(answers)) {
    throw new Error("Invalid answers format")
  }

  const score = answers.filter(answer => answer.isCorrect).length

  const passed = score >= PASSING_SCORE

  return {
    score,
    passed,
  }
}
