import { calculateRank } from "./progression"

export function completeTask(adventurer, task) {
  if (adventurer.completedTasks.includes(task.id)) {
    return adventurer
  }

  const newXP = adventurer.xp + task.xpReward
  const newRank = calculateRank(newXP)

  return {
    ...adventurer,
    xp: newXP,
    rank: newRank,
    completedTasks: [...adventurer.completedTasks, task.id]
  }
}