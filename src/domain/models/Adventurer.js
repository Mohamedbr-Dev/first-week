// Adventurer Model Factory

export function createAdventurer({ id, name, email }) {
  return {
    id,
    name,
    email,

    rank: "F",
    xp: 0,
    level: 1,

    activeMissionId: null,
    completedMissions: [],

    createdAt: new Date().toISOString(),

    avatar: "/images/caractere.png"  
  }
}
