import { calculateRank } from "./RankEngine"

export function applyXp(adventurer, gainedXp) {
  const newXp = adventurer.xp + gainedXp

  const newRank = calculateRank(newXp)

  const rankUp = newRank !== adventurer.rank

  return {
    ...adventurer,
    xp: newXp,
    rank: newRank,
    level: rankUp ? adventurer.level + 1 : adventurer.level,
    rankUp
  }
}
