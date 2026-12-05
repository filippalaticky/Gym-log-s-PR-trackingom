import { defineStore } from "pinia"
import { ref, computed, watch } from "vue"
import { loadData, saveData } from "@/utils/storage"
import { createId } from "@/utils/helpers"
import { DEFAULT_EXERCISES } from "@/data/defaults"

const STORAGE_KEY = "gymlog-exercises"

export const useExerciseStore = defineStore("exercises", () => {
  const exercises = ref(loadData(STORAGE_KEY, DEFAULT_EXERCISES))

  watch(exercises, (value) => saveData(STORAGE_KEY, value), { deep: true })

  // Map kvoli rychlemu hladaniu podla id (namiesto find v kazdom komponente)
  const byId = computed(() => new Map(exercises.value.map((e) => [e.id, e])))

  const sortedByName = computed(() =>
    [...exercises.value].sort((a, b) => a.name.localeCompare(b.name, "sk"))
  )

  function nameOf(id) {
    return byId.value.get(id)?.name ?? "Neznámy cvik"
  }

  function addExercise(name, category) {
    const trimmed = name.trim()
    const exists = exercises.value.some((e) => e.name.toLowerCase() === trimmed.toLowerCase())
    if (!trimmed || exists) return false

    exercises.value.push({ id: createId(), name: trimmed, category })
    return true
  }

  function removeExercise(id) {
    exercises.value = exercises.value.filter((e) => e.id !== id)
  }

  // ak niekto zmazal zakladne cviky a chce demo data
  function ensureDefaults() {
    for (const ex of DEFAULT_EXERCISES) {
      if (!byId.value.has(ex.id)) exercises.value.push({ ...ex })
    }
  }

  function reset() {
    exercises.value = DEFAULT_EXERCISES.map((e) => ({ ...e }))
  }

  return { exercises, byId, sortedByName, nameOf, addExercise, removeExercise, ensureDefaults, reset }
})
