import { indentWithTab } from '@codemirror/commands'
import { javascript } from '@codemirror/lang-javascript'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { EditorState, Prec } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
import { tags } from '@lezer/highlight'
import { basicSetup } from 'codemirror'
import { useEffect, useRef } from 'react'
import { copy } from '../content/copy.js'

const colors = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword], color: '#a33a16', fontWeight: '600' },
  { tag: [tags.string, tags.special(tags.string)], color: '#1b6a52' },
  { tag: [tags.number, tags.bool, tags.null], color: '#7a3e9d' },
  { tag: tags.comment, color: '#75695c', fontStyle: 'italic' },
  { tag: tags.function(tags.variableName), color: '#1d4f91' },
])

function runOnModEnter(event, handlers) {
  if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return false
  event.preventDefault()
  if (!event.repeat) handlers.current.onRun()
  return true
}

/**
 * One editor, many documents. Each `docKey` keeps its own state (undo history,
 * cursor), so switching files loses nothing.
 */
export function CodeEditor({ docKey, label, value, onChange, onRun, readOnly }) {
  const host = useRef(null)
  const view = useRef(null)
  const states = useRef(new Map())
  const current = useRef(null)
  const handlers = useRef({})
  handlers.current = { onChange, onRun }

  useEffect(() => {
    view.current = new EditorView({ parent: host.current })
    return () => view.current.destroy()
  }, [])

  useEffect(() => {
    const editor = view.current
    if (current.current) states.current.set(current.current, editor.state)
    const id = `${docKey}:${readOnly}`
    current.current = id

    const cached = states.current.get(id)
    const state =
      cached?.doc.toString() === value
        ? cached
        : EditorState.create({
            doc: value,
            extensions: [
              Prec.highest(EditorView.domEventHandlers({ keydown: (event) => runOnModEnter(event, handlers) })),
              basicSetup,
              keymap.of([indentWithTab]),
              javascript(),
              syntaxHighlighting(colors),
              EditorState.tabSize.of(2),
              EditorState.readOnly.of(readOnly),
              EditorView.contentAttributes.of({ 'aria-label': label, dir: 'ltr' }),
              EditorView.updateListener.of((update) => {
                if (update.docChanged) handlers.current.onChange(update.state.doc.toString())
              }),
            ],
          })
    editor.setState(state)
    // `value` follows the editor itself while typing; only a new document resets it.
  }, [docKey, readOnly]) // eslint-disable-line react-hooks/exhaustive-deps

  return <div className="editor" ref={host} dir="ltr" data-readonly={readOnly} title={readOnly ? copy.readOnly : undefined} />
}
