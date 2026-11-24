import { lineFor } from '../content/characters.js'
import { copy } from '../content/copy.js'
import { createRng } from '../engine/rng.js'

function explosionMessage(say, cause) {
  const mood = { mood: 'bad', outcome: true }
  if (cause?.type === 'approved') return say('yassine', 'pr-explosion', mood)
  if (cause?.type === 'regression')
    return say('yassine', 'regression', { ...mood, hint: copy.regressionReport(cause.check) })
  return say('yassine', 'explosion', mood)
}

/** Messages are derived from events, so they never need saving. */
export function messagesOf(world, missions) {
  return world.events.flatMap((event, index) => {
    const mission = missions.find((m) => m.id === event.missionId)
    // Only what had happened by then may colour the line.
    // (and, for the farewell, whether work was left).
    const past = { events: world.events.slice(0, event.type === 'day-end' ? index + 1 : index) }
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
