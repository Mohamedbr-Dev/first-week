import { ranks } from "../data/ranks"

export function calculateRank(xp) {
  let currentRank = ranks[0]

  for (let rank of ranks) {
    if (xp >= rank.minXP) {
      currentRank = rank
    }
  }

  return currentRank.name
}