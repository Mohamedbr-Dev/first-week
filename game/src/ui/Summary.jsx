import { motion } from 'framer-motion'
import { copy } from '../content/copy.js'
import { summaryOf, weekAfter } from '../world/reducer.js'
import { DAYS } from '../world/rules.js'
import { lessonOf } from './day.js'
import { Message } from './Messages.jsx'
import { messagesOf, questionOutcome } from './messages.js'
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

/** After Friday: one line per day, then every lesson the week taught. */
function WeekSummary({ world }) {
  const { past } = weekAfter(world)
  const lessons = [...new Set(past.map((day) => lessonOf(day.lessonSite)).filter(Boolean))]
  return (
    <section className="week" aria-label={copy.weekTitle}>
      <h2 className="heading">{copy.weekTitle}</h2>
      <ul className="week__days">
        {past.map((day, index) => (
          <li key={index}>
            <b>{copy.dayNames[index]}</b>: {copy.weekDay(day.saved.length, day.broken.length, day.unfinished.length)}
          </li>
        ))}
      </ul>
      {lessons.length > 0 && (
        <>
          <h3 className="heading heading--small">{copy.weekLessons}</h3>
          <ul className="week__lessons">
            {lessons.map((lesson) => (
              <li key={lesson}>
                <Rich text={lesson} />
              </li>
            ))}
          </ul>
          <Glossary texts={lessons} />
        </>
      )}
    </section>
  )
}

export function Summary({ world, missions, onReplay, onNextDay }) {
  const { broken, saved, unfinished, lessonFrom } = summaryOf(world)
  const lesson = missions.find((m) => m.id === lessonFrom)?.lesson
  const messages = messagesOf(world, missions)
  const news = messages.filter((m) => m.outcome)
  const farewell = messages.slice(-2)
  const lastDay = world.week.day === DAYS

  return (
    <motion.main className="summary" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
      <h1>{copy.summaryTitle(copy.dayNames[world.week.day - 1])}</h1>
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
      {missions
        .filter((m) => m.kind === 'vague')
        .map((m) => (
          <p key={m.id} className="summary__question">
            <b>{copy.kinds.vague}</b>: {copy.questionOutcome[questionOutcome(world.missions[m.id].requested, m.story.questions)]}
          </p>
        ))}
      {lesson && (
        <section className="lesson">
          <h2 className="heading">{copy.lesson}</h2>
          <p>
            <Rich text={lesson} />
          </p>
          <Glossary texts={[lesson]} />
        </section>
      )}
      {lastDay && <WeekSummary world={world} />}
      <div className="summary__actions">
        <button className="button button--primary" onClick={onNextDay}>
          {lastDay ? copy.newWeek : copy.nextDayOf(copy.dayNames[world.week.day])}
        </button>
        <button className="button" onClick={onReplay}>{copy.replay}</button>
      </div>
      <p className="muted">
        {copy.seed}: <bdi>{world.seed}</bdi>
      </p>
    </motion.main>
  )
}
