// Every number the playtest may want to tune lives here.
export const DAY_START = 9 * 60
export const DAY_END = 17 * 60
export const START_TRUST = 60
export const START_SATISFACTION = 70
export const COST = { RUN: 5, ASK: 15, EXPLAIN: 5, DEPLOY: 10, REVIEW: 10, ROLLBACK: 5, REQUEST: 10 }
export const MAX_HINTS = 3
/** A vague request offers this many questions to its sender. */
export const QUESTIONS = 3

/** A week is Monday to Friday. */
export const DAYS = 5
/** Each morning, a meter below its start value climbs back this share of the gap. */
export const MORNING_RECOVERY = 0.5
/**
 * Difficulty of the bug, the PR, the extra mission (a feature or a vague request, from
 * Wednesday) and the incident, day by day. Monday's first mission measures the player.
 */
export const DIFFICULTY = {
  support: [[1, 1, 1, 1], [1, 1, 1, 2], [1, 2, 1, 2], [1, 2, 1, 2], [1, 2, 1, 2]],
  solo: [[1, 2, 2, 2], [1, 2, 2, 2], [2, 2, 2, 2], [2, 2, 2, 2], [2, 2, 2, 2]],
}
/** Which slot of a DIFFICULTY row each kind reads. */
export const SLOT = { bug: 0, pr: 1, feature: 2, vague: 2, incident: 3 }

/** Good and bad news both take this long, so silence never gives the answer away. */
export const OUTCOME_DELAY = 60

export const GOOD = {
  bug: { trust: 8, satisfaction: 8 },
  pr: { trust: 8, satisfaction: 8 },
  feature: { trust: 8, satisfaction: 8 },
  vague: { trust: 8, satisfaction: 8 },
  incident: { trust: 10, satisfaction: 10 },
}
export const BAD = {
  bug: { trust: -8, satisfaction: -12 },
  pr: { trust: -8, satisfaction: -12 },
  feature: { trust: -8, satisfaction: -12 },
  vague: { trust: -8, satisfaction: -12 },
  incident: { trust: -8, satisfaction: -16 },
}
export const BOUNCED = { trust: -8, satisfaction: 0 }
export const ROLLBACK = { trust: 4, satisfaction: -4 }
export const FALSE_MARK = { trust: -2, satisfaction: 0 }
export const UNFINISHED = { trust: -5, satisfaction: 0 }
export const INCIDENT_DRAIN = { every: 30, trust: 0, satisfaction: -2 }
