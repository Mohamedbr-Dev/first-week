import { motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { characters } from '../content/characters.js'
import { copy } from '../content/copy.js'
import { formatTime } from './day.js'
import { Rich } from './Rich.jsx'

export function Message({ message }) {
  const { from, text, subject, body, hint, at, mood, question } = message
  if (from === 'system')
    return (
      <p className="note">
        {text} <bdi className="time">{formatTime(at)}</bdi>
      </p>
    )

  const { name, role, avatar } = characters[from]
  return (
    <div className={`message message--${from}`} data-mood={mood}>
      <span className="message__avatar" aria-hidden="true">{avatar}</span>
      <div className="message__bubble">
        <p className="message__who">
          <b>{name}</b> <span>{role}</span> <bdi className="time">{formatTime(at)}</bdi>
        </p>
        {question && <p className="message__question">{copy.youAsked(question)}</p>}
        <p>{text}</p>
        {subject && <p className="message__subject">{subject}</p>}
        {body && <p>{body}</p>}
        {hint && (
          <p className="message__hint">
            <Rich text={hint} />
          </p>
        )}
      </div>
    </div>
  )
}

export function Messages({ messages }) {
  const list = useRef(null)
  useEffect(() => {
    list.current.scrollTop = list.current.scrollHeight
  }, [messages.length])

  return (
    <div className="messages">
      <h2 className="heading">{copy.messages}</h2>
      <div className="messages__list" ref={list} role="log" aria-label={copy.messages} tabIndex={0}>
        {messages.map((message) => (
          <motion.div key={message.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <Message message={message} />
          </motion.div>
        ))}
      </div>
    </div>
  )
}
