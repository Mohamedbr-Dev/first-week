import { RANKS } from "../models/RankConfig.js"

export function calculateRank(xp) {
  const ranksArray = Object.values(RANKS);
  let currentRank = ranksArray[0];

  for (let rank of ranksArray) {
    if (xp >= rank.minXP) {
      currentRank = rank;
    } else {
      break;
    }
  }

  return currentRank.name;
}