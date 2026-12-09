<script setup>
import { ref, computed } from "vue"
import { useExerciseStore } from "@/stores/exercises"
import { useWorkoutStore } from "@/stores/workouts"
import { useRecordStore } from "@/stores/records"
import { CATEGORIES } from "@/data/defaults"
import BaseButton from "@/components/BaseButton.vue"
import ConfirmDialog from "@/components/ConfirmDialog.vue"

const exerciseStore = useExerciseStore()
const workoutStore = useWorkoutStore()
const recordStore = useRecordStore()

const newName = ref("")
const newCategory = ref(CATEGORIES[0])
const formError = ref("")
const search = ref("")

const toDelete = ref(null)
const confirmOpen = ref(false)

// pocet pouziti si spocitam raz pre vsetky cviky, nie v kazdom riadku zvlast
const usage = computed(() => {
  const counts = new Map()
  for (const workout of workoutStore.workouts) {
    for (const entry of workout.exercises) {
      counts.set(entry.exerciseId, (counts.get(entry.exerciseId) ?? 0) + 1)
    }
  }
  return counts
})

const grouped = computed(() => {
  const text = search.value.trim().toLowerCase()
  return CATEGORIES.map((category) => ({
    category,
    items: exerciseStore.sortedByName.filter(
      (e) => e.category === category && e.name.toLowerCase().includes(text)
    )
  })).filter((group) => group.items.length > 0)
})

function addExercise() {
  formError.value = ""
  if (!newName.value.trim()) {
    formError.value = "Zadaj názov cviku."
    return
  }
  const ok = exerciseStore.addExercise(newName.value, newCategory.value)
  if (!ok) {
    formError.value = "Cvik s týmto názvom už existuje."
    return
  }
  newName.value = ""
}

function askDelete(exercise) {
  toDelete.value = exercise
  confirmOpen.value = true
}

function confirmDelete() {
  exerciseStore.removeExercise(toDelete.value.id)
  toDelete.value = null
}
</script>

<template>
  <div>
    <div class="page-head">
      <div>
        <h1>Cviky</h1>
        <p>{{ exerciseStore.exercises.length }} cvikov v zozname</p>
      </div>
    </div>

    <div class="layout">
      <form
        class="panel add-form"
        @submit.prevent="addExercise"
      >
        <h2>Pridať cvik</h2>
        <label for="ex-name">Názov</label>
        <input
          id="ex-name"
          v-model="newName"
          type="text"
          maxlength="40"
          placeholder="napr. Hip thrust"
        >
        <label
          for="ex-cat"
          class="mt"
        >Kategória</label>
        <select
          id="ex-cat"
          v-model="newCategory"
        >
          <option
            v-for="category in CATEGORIES"
            :key="category"
            :value="category"
          >
            {{ category }}
          </option>
        </select>
        <p
          v-if="formError"
          class="form-error"
        >
          {{ formError }}
        </p>
        <BaseButton
          type="submit"
          class="mt"
        >
          Pridať
        </BaseButton>
      </form>

      <div>
        <input
          v-model="search"
          type="search"
          placeholder="Hľadať cvik…"
          class="search"
          aria-label="Hľadať cvik"
        >

        <p
          v-if="!grouped.length"
          class="muted"
        >
          Nič sa nenašlo.
        </p>

        <section
          v-for="group in grouped"
          :key="group.category"
          class="group"
        >
          <h3>{{ group.category }}</h3>
          <ul>
            <li
              v-for="exercise in group.items"
              :key="exercise.id"
            >
              <RouterLink :to="{ name: 'exercise-detail', params: { id: exercise.id } }">
                {{ exercise.name }}
              </RouterLink>
              <span class="info num">
                <template v-if="recordStore.bestFor(exercise.id)">
                  PR {{ recordStore.bestFor(exercise.id).weight }} kg ·
                </template>
                {{ usage.get(exercise.id) ?? 0 }}× v tréningoch
              </span>
              <button
                v-if="!usage.has(exercise.id)"
                type="button"
                class="delete"
                title="Zmazať cvik"
                @click="askDelete(exercise)"
              >
                ✕
              </button>
            </li>
          </ul>
        </section>
        <p class="muted small">
          Cvik, ktorý je použitý v nejakom tréningu, sa nedá zmazať.
        </p>
      </div>
    </div>

    <ConfirmDialog
      v-model="confirmOpen"
      title="Zmazať cvik?"
      :message="toDelete ? `${toDelete.name} sa odstráni zo zoznamu.` : ''"
      @confirm="confirmDelete"
    />
  </div>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 24px;
  align-items: start;
}

.add-form h2 {
  font-size: 1rem;
}

.mt {
  margin-top: 12px;
}

.search {
  margin-bottom: 16px;
}

.group {
  margin-bottom: 20px;
}

.group h3 {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--muted);
  margin-bottom: 6px;
}

ul {
  list-style: none;
  margin: 0;
  padding: 0;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
}

li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 14px;
  border-bottom: 1px solid var(--line);
}

li:last-child {
  border-bottom: none;
}

li a {
  font-weight: 600;
  text-decoration: none;
}

li a:hover {
  color: var(--accent);
}

.info {
  margin-left: auto;
  font-size: 0.8rem;
  color: var(--muted);
}

.delete {
  background: none;
  border: none;
  color: var(--muted);
  cursor: pointer;
  padding: 2px 6px;
}

.delete:hover {
  color: var(--danger);
}

.small {
  font-size: 0.85rem;
}

@media (max-width: 720px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>
