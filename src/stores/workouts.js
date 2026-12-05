import { defineStore } from "pinia"
import { ref, computed, watch } from "vue"
import { loadData, saveData } from "@/utils/storage"
import { createId, workoutVolume } from "@/utils/helpers"
import { createDemoWorkouts } from "@/data/defaults"

const STORAGE_KEY = "gymlog-workouts"

export const useWorkoutStore = defineStore("workouts", () => {
  const workouts = ref(loadData(STORAGE_KEY, []))

  watch(workouts, (value) => saveData(STORAGE_KEY, value), { deep: true })

  // najnovsie prve
  const sorted = computed(() =>
    [...workouts.value].sort((a, b) => b.date.localeCompare(a.date))
  )

  const totalVolume = computed(() =>
    workouts.value.reduce((sum, w) => sum + workoutVolume(w), 0)
  )

  function getById(id) {
    return workouts.value.find((w) => w.id === id)
  }

  function usageCount(exerciseId) {
    return workouts.value.filter((w) => w.exercises.some((e) => e.exerciseId === exerciseId)).length
  }

  function addWorkout(data) {
    const workout = { ...data, id: createId() }
    workouts.value.push(workout)
    return workout.id
  }

  function updateWorkout(id, data) {
    const index = workouts.value.findIndex((w) => w.id === id)
    if (index !== -1) workouts.value[index] = { ...data, id }
  }

  function removeWorkout(id) {
    workouts.value = workouts.value.filter((w) => w.id !== id)
  }

  function loadDemo() {
    workouts.value = createDemoWorkouts()
  }

  function clearAll() {
    workouts.value = []
  }

  return {
    workouts,
    sorted,
    totalVolume,
    getById,
    usageCount,
    addWorkout,
    updateWorkout,
    removeWorkout,
    loadDemo,
    clearAll
  }
})
