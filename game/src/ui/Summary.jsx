import { motion } from 'framer-motion'
import { copy } from '../content/copy.js'
import { summaryOf } from '../world/reducer.js'
import { Message } from './Messages.jsx'
import { messagesOf } from './messages.js'
import { Glossary, Rich } from './Rich.jsx'

function MissionList({ title, ids, missions, empty, mark }) {
  return (
    <section className="summary__list">
      <h2 className="heading">{title}</h2>
      {ids.length === 0 && <p className="muted">{empty}</p>}
      <ul>
        {ids.map((id) => {
          const { kind, story } = missions.find((m) => m.id === id)
          return (
            <li key={id}>
              <span aria-hidden="true">{mark}</span> <b>{copy.kinds[kind]}</b>: {story.subject}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function Summary({ world, missions, onReplay, onNextDay }) {
  const { broken, saved, unfinished, lessonFrom } = summaryOf(world)
  const lesson = missions.find((m) => m.id === lessonFrom)?.lesson
  const messages = messagesOf(world, missions)
  const news = messages.filter((m) => m.outcome)
  const farewell = messages.slice(-2)

  return (
    <motion.main className="summary" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
      <h1>{copy.summaryTitle}</h1>
      {news.length > 0 && (
        <section className="summary__news">
          <h2 className="heading">{copy.news}</h2>
          {news.map((message) => (
            <div key={message.id}>
              <p className="muted">{missions.find((m) => m.id === message.missionId).story.subject}</p>
              <Message message={message} />
            </div>
          ))}
        </section>
      )}
      {farewell.map((message) => (
        <Message key={message.id} message={message} />
      ))}
      <div className="summary__lists">
        <MissionList title={copy.broken} ids={broken} missions={missions} empty={unfinished.length ? copy.nothingExploded : copy.nothingBroken} mark="💥" />
        <MissionList title={copy.saved} ids={saved} missions={missions} empty={copy.nothingSaved} mark="✓" />
        {unfinished.length > 0 && <MissionList title={copy.unfinished} ids={unfinished} missions={missions} mark="–" />}
      </div>
      {lesson && (
        <section className="lesson">
          <h2 className="heading">{copy.lesson}</h2>
          <p>
            <Rich text={lesson} />
          </p>
          <Glossary texts={[lesson]} />
        </section>
      )}
      <div className="summary__actions">
        <button className="button button--primary" onClick={onNextDay}>{copy.nextDay}</button>
        <button className="button" onClick={onReplay}>{copy.replay}</button>
      </div>
      <p className="muted">
        {copy.seed}: <bdi>{world.seed}</bdi>
      </p>
    </motion.main>
  )
}
