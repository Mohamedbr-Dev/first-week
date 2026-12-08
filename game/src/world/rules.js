// Every number the playtest may want to tune lives here.
export const DAY_START = 9 * 60
export const DAY_END = 17 * 60
export const START_TRUST = 60
export const START_SATISFACTION = 70
export const COST = { RUN: 5, ASK: 15, EXPLAIN: 5, DEPLOY: 10, REVIEW: 10, ROLLBACK: 5 }
export const MAX_HINTS = 3

/** Good and bad news both take this long, so silence never gives the answer away. */
export const OUTCOME_DELAY = 60

export const GOOD = {
  bug: { trust: 8, satisfaction: 8 },
  pr: { trust: 8, satisfaction: 8 },
  incident: { trust: 10, satisfaction: 10 },
}
export const BAD = {
  bug: { trust: -8, satisfaction: -12 },
  pr: { trust: -8, satisfaction: -12 },
  incident: { trust: -8, satisfaction: -16 },
}
export const BOUNCED = { trust: -8, satisfaction: 0 }
export const ROLLBACK = { trust: 4, satisfaction: -4 }
export const FALSE_MARK = { trust: -2, satisfaction: 0 }
export const UNFINISHED = { trust: -5, satisfaction: 0 }
export const INCIDENT_DRAIN = { every: 30, trust: 0, satisfaction: -2 }
