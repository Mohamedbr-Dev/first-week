const near = (a, b) => a.file === b.file && Math.abs(a.line - b.line) <= 1

export function scoreReview({ faulty, marked, verdict }) {
  const caught = faulty.every((bad) => marked.some((mark) => near(mark, bad)))
  const falseMarks = marked.filter((mark) => !faulty.some((bad) => near(mark, bad))).length
  const good = verdict === 'request-changes' && caught && falseMarks <= 1
  return { caught, falseMarks, outcome: good ? 'good' : 'bad' }
}
