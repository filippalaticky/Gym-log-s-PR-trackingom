import { toIsoDate } from "@/utils/helpers"

export const CATEGORIES = ["Hrudník", "Chrbát", "Nohy", "Ramená", "Ruky", "Iné"]

export const DEFAULT_EXERCISES = [
  { id: "bench", name: "Tlak na lavičke", category: "Hrudník" },
  { id: "incline-db", name: "Šikmý tlak s jednoručkami", category: "Hrudník" },
  { id: "dips", name: "Dipy", category: "Hrudník" },
  { id: "deadlift", name: "Mŕtvy ťah", category: "Chrbát" },
  { id: "row", name: "Príťahy v predklone", category: "Chrbát" },
  { id: "pullup", name: "Zhyby", category: "Chrbát" },
  { id: "squat", name: "Drep", category: "Nohy" },
  { id: "rdl", name: "Rumunský mŕtvy ťah", category: "Nohy" },
  { id: "legpress", name: "Leg press", category: "Nohy" },
  { id: "ohp", name: "Tlak nad hlavu", category: "Ramená" },
  { id: "lateral", name: "Upažovanie", category: "Ramená" },
  { id: "curl", name: "Bicepsový zdvih", category: "Ruky" },
  { id: "skull", name: "Francúzsky tlak", category: "Ruky" }
]

// plan pre ukazkove data: [cvik, startovacia vaha, prirastok za tyzden, opakovania, serie]
const PLAN = {
  Push: [["bench", 70, 2.5, 5, 4], ["ohp", 40, 1.25, 6, 3], ["incline-db", 24, 1, 10, 3], ["skull", 25, 1, 10, 3]],
  Pull: [["deadlift", 110, 5, 4, 3], ["row", 60, 2.5, 8, 3], ["pullup", 0, 0, 8, 3], ["curl", 12, 0.5, 10, 3]],
  Legs: [["squat", 90, 2.5, 5, 4], ["rdl", 80, 2.5, 8, 3], ["legpress", 150, 10, 10, 3], ["lateral", 8, 0.5, 12, 3]]
}

// 8 tyzdnov push/pull/legs, nie je tam random, aby sa data dali zopakovat
export function createDemoWorkouts() {
  const workouts = []
  const start = new Date()
  start.setDate(start.getDate() - 7 * 7 - 4)
  const days = [["Push", 0], ["Pull", 2], ["Legs", 4]]

  for (let week = 0; week < 8; week++) {
    for (const [name, offset] of days) {
      const date = new Date(start)
      date.setDate(start.getDate() + week * 7 + offset)
      if (date > new Date()) continue

      // 6. tyzden je deload, nech grafy nie su len rovna ciara
      const deload = week === 5
      const exercises = PLAN[name].map(([exerciseId, base, step, reps, sets], i) => {
        const weight = deload ? base + step * (week - 2) : base + step * week
        return {
          id: `demo-${week}-${name}-${i}`,
          exerciseId,
          sets: Array.from({ length: sets }, (_, s) => ({
            id: `demo-${week}-${name}-${i}-${s}`,
            weight,
            reps: s === sets - 1 && week % 2 === 1 ? reps - 1 : reps
          }))
        }
      })

      workouts.push({
        id: `demo-${week}-${name}`,
        name,
        date: toIsoDate(date),
        note: deload ? "Deload týždeň" : "",
        exercises
      })
    }
  }
  return workouts
}
