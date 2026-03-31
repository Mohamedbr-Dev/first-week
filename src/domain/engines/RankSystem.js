export const RANK_ORDER = ["F", "E", "D", "C", "B", "A", "S"]

export function canAcceptMission(adventurer, mission) {
  return (
    RANK_ORDER.indexOf(adventurer.rank) >=
    RANK_ORDER.indexOf(mission.requiredRank) 
  )
}