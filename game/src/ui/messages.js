import { lineFor } from '../content/characters.js'
import { hiddenChecks } from '../content/checks.js'
import { copy } from '../content/copy.js'
import { explanations } from '../content/explanations.js'
import { createRng } from '../engine/rng.js'

/** How far a fix that did not hold got, and the first thing the customer still lacks. */
export function symptomReport(progress) {
  const steps = hiddenChecks.find((c) => c.id === progress?.checkId)?.steps
  const step = steps?.[progress.passed]
  return step ? copy.symptomReport(progress.passed, steps.length, step) : null
}

function explosionMessage(say, cause) {
  const mood = { mood: 'bad', outcome: true }
  if (cause?.type === 'approved') return say('yassine', 'pr-explosion', mood)
  if (cause?.type === 'regression')
    return say('yassine', 'regression', { ...mood, hint: copy.regressionReport(cause.check) })
  const report = symptomReport(cause?.progress)
  return say('yassine', 'explosion', report ? { ...mood, hint: report } : mood)
}

/** For the summary: true if the question that mattered was asked, false if only others, null if none. */
export function questionOutcome(requested, questions) {
  if (!requested?.length) return null
  return requested.some((index) => questions[index]?.key === true)
}

/** Messages are derived from events, so they never need saving. */
export function messagesOf(world, missions) {
  return world.events.flatMap((event, index) => {
    const mission = missions.find((m) => m.id === event.missionId)
    // Only what had happened by then may colour the line.
    // (and, for the farewell, whether work was left).
    const past = { week: world.week, events: world.events.slice(0, event.type === 'day-end' ? index + 1 : index) }
    const say = (characterId, situation, extra) => ({
      id: `${index}-${characterId}`,
      at: event.at,
      from: characterId,
      missionId: event.missionId,
      text: lineFor({ characterId, situation, world: past, rng: createRng(`${world.seed}:${index}:${characterId}`) }),
      ...extra,
    })
    const note = (text) => ({ id: `${index}-system`, at: event.at, from: 'system', missionId: event.missionId, text })

    switch (event.type) {
      case 'day-start':
        return [say('salma', 'greet')]
      case 'ticket-opened': {
        const { from, subject, body } = mission.story
        return [say(from, 'new-ticket', { subject, body })]
      }
      case 'asked':
        return [say('salma', 'hint', { hint: mission.hints[event.hint] })]
      case 'requested': {
        const { text, answer } = mission.story.questions[event.question]
        return [{ id: `${index}-answer`, at: event.at, from: mission.story.from, missionId: event.missionId, question: text, text: answer }]
      }
      case 'explained':
        return [say('salma', 'explain', { subject: event.fn, hint: explanations[event.fn] })]
      case 'good':
        return [say(mission.story.from, 'good-outcome', { mood: 'good', outcome: true })]
      case 'explosion':
        return [explosionMessage(say, event.cause)]
      case 'bounced':
        return [say('salma', event.caught ? 'bounced-noisy' : 'bounced', { mood: 'bad', outcome: true })]
      case 'false-marks':
        return [say('salma', 'review-false-marks')]
      case 'rollback':
        return [say('salma', 'rollback', { outcome: true })]
      case 'day-end':
        return [say('salma', 'day-end'), say('yassine', 'day-end')]
      case 'deployed':
      case 'reviewed':
      case 'drain':
        return [note(copy.events[event.type])]
      default:
        return []
    }
  })
}
