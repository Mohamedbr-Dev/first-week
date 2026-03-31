// ══════════════════════════════════════════════════════════
// ConceptBox.jsx
// ══════════════════════════════════════════════════════════
import "./ConceptBox.css"
 
export default function ConceptBox({ concept }) {
  if (!concept) return null
  return (
    <div className="ms-concept">
      <div className="ms-concept__label">📘 Concept · {concept.title}</div>
      <p className="ms-concept__text">{concept.summary}</p>
    </div>
  )
}