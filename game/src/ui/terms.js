import { glossary } from '../content/glossary.js'

/**
 * Game text writes technical terms between backticks: "الـ `array`".
 * Returns [{ text }, { term }, …]; unbalanced backticks leave the text as it is.
 */
export function splitTerms(text) {
  const parts = text.split('`')
  if (parts.length % 2 === 0) return [{ text }]
  return parts.map((part, i) => (i % 2 ? { term: part } : { text: part })).filter((p) => p.term || p.text)
}

/** The glossary entries the given texts use, once each, in order of appearance. */
export function termsIn(texts) {
  const seen = new Set()
  for (const text of texts) for (const { term } of splitTerms(text)) if (term && glossary[term]) seen.add(term)
  return [...seen].map((term) => ({ term, meaning: glossary[term] }))
}
