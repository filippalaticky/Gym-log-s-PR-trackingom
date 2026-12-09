import { defineStore } from "pinia"
import { computed } from "vue"
import { useWorkoutStore } from "./workouts"
import { useExerciseStore } from "./exercises"
import { estimate1rm } from "@/utils/helpers"

// rekordy sa neukladaju zvlast, vsetko sa vypocita z treningov
// (ked sa trening upravi alebo zmaze, rekordy sa prepocitaju samy)
export const useRecordStore = defineStore("records", () => {
  const workoutStore = useWorkoutStore()
  const exerciseStore = useExerciseStore()

  // jeden prechod cez treningy od najstarsieho -> historia, najlepsie vykony a PR udalosti naraz
  const analysis = computed(() => {
    const chronological = [...workoutStore.workouts].sort((a, b) => a.date.localeCompare(b.date))
    const history = new Map()
    const best = new Map()
    const events = []

    for (const workout of chronological) {
      for (const entry of workout.exercises) {
        const sets = entry.sets.filter((s) => s.reps > 0)
        if (sets.length === 0) continue

        let top = sets[0]
        let topE1rm = 0
        for (const set of sets) {
          if (set.weight > top.weight || (set.weight === top.weight && set.reps > top.reps)) top = set
          topE1rm = Math.max(topE1rm, estimate1rm(set.weight, set.reps))
        }

        const previous = best.get(entry.exerciseId)
        const isPr = previous !== undefined && top.weight > previous.weight

        if (isPr) {
          events.push({
            workoutId: workout.id,
            exerciseId: entry.exerciseId,
            date: workout.date,
            weight: top.weight,
            reps: top.reps,
            previous: previous.weight
          })
        }

        if (!previous || top.weight > previous.weight) {
          best.set(entry.exerciseId, {
            weight: top.weight,
            reps: top.reps,
            date: workout.date,
            e1rm: Math.max(topE1rm, previous?.e1rm ?? 0)
          })
        } else if (topE1rm > previous.e1rm) {
          previous.e1rm = topE1rm
        }

        if (!history.has(entry.exerciseId)) history.set(entry.exerciseId, [])
        history.get(entry.exerciseId).push({
          workoutId: workout.id,
          date: workout.date,
          weight: top.weight,
          reps: top.reps,
          e1rm: topE1rm,
          sets: sets.length,
          isPr
        })
      }
    }

    return { history, best, events }
  })

  const records = computed(() => {
    const rows = []
    for (const [exerciseId, rec] of analysis.value.best) {
      const exercise = exerciseStore.byId.get(exerciseId)
      if (!exercise) continue
      rows.push({ exerciseId, name: exercise.name, category: exercise.category, ...rec })
    }
    return rows
  })

  // najnovsie PR prve
  const recentPrs = computed(() => [...analysis.value.events].reverse())

  const prCountByWorkout = computed(() => {
    const counts = new Map()
    for (const event of analysis.value.events) {
      counts.set(event.workoutId, (counts.get(event.workoutId) ?? 0) + 1)
    }
    return counts
  })

  function historyFor(exerciseId) {
    return analysis.value.history.get(exerciseId) ?? []
  }

  function bestFor(exerciseId) {
    return analysis.value.best.get(exerciseId) ?? null
  }

  function prExercisesIn(workoutId) {
    return analysis.value.events
      .filter((e) => e.workoutId === workoutId)
      .map((e) => e.exerciseId)
  }

  return { records, recentPrs, prCountByWorkout, historyFor, bestFor, prExercisesIn }
})
