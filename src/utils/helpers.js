export function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

// odhad 1RM podla Epleyho vzorca
export function estimate1rm(weight, reps) {
  if (!reps || reps < 1) return 0
  if (reps === 1) return weight
  return Math.round(weight * (1 + reps / 30) * 10) / 10
}

export function workoutVolume(workout) {
  let total = 0
  for (const entry of workout.exercises) {
    for (const set of entry.sets) {
      total += (set.weight || 0) * (set.reps || 0)
    }
  }
  return total
}

export function countSets(workout) {
  return workout.exercises.reduce((sum, entry) => sum + entry.sets.length, 0)
}

// datum ukladam ako "YYYY-MM-DD", T00:00 aby to neposunulo casove pasmo
export function formatDate(iso, long = false) {
  if (!iso) return ""
  const options = long
    ? { weekday: "long", day: "numeric", month: "long", year: "numeric" }
    : { day: "numeric", month: "numeric", year: "numeric" }
  return new Date(iso + "T00:00:00").toLocaleDateString("sk-SK", options)
}

export function toIsoDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function todayIso() {
  return toIsoDate(new Date())
}

export function formatKg(value) {
  return value.toLocaleString("sk-SK", { maximumFractionDigits: 1 }) + " kg"
}
