import { copy } from '../content/copy.js'
import { glossary } from '../content/glossary.js'
import { splitTerms, termsIn } from './terms.js'

/** Arabic text with its technical terms shown in English, left to right. */
export function Rich({ text }) {
  return splitTerms(text).map((part, i) =>
    part.term ? (
      <code key={i} className="term" lang="en" dir="ltr" title={glossary[part.term]}>
        {part.term}
      </code>
    ) : (
      part.text
    ),
  )
}

/** The terms these texts use, each with its short Arabic explanation. */
export function Glossary({ texts }) {
  const terms = termsIn(texts)
  if (!terms.length) return null
  return (
    <ul className="glossary" aria-label={copy.glossaryTitle}>
      {terms.map(({ term, meaning }) => (
        <li key={term}>
          <code className="term" lang="en" dir="ltr">{term}</code>: {meaning}
        </li>
      ))}
    </ul>
  )
}
