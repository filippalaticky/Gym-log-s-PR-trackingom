<script setup>
import { ref, computed } from "vue"
import { useWorkoutStore } from "@/stores/workouts"
import { useExerciseStore } from "@/stores/exercises"
import { useRecordStore } from "@/stores/records"
import WorkoutCard from "@/components/WorkoutCard.vue"
import EmptyState from "@/components/EmptyState.vue"
import BaseButton from "@/components/BaseButton.vue"

const workoutStore = useWorkoutStore()
const exerciseStore = useExerciseStore()
const recordStore = useRecordStore()

const search = ref("")
const exerciseFilter = ref("")
const onlyPr = ref(false)

const filtered = computed(() => {
  const text = search.value.trim().toLowerCase()
  return workoutStore.sorted.filter((w) => {
    if (text && !(w.name || "").toLowerCase().includes(text) && !(w.note || "").toLowerCase().includes(text)) {
      return false
    }
    if (exerciseFilter.value && !w.exercises.some((e) => e.exerciseId === exerciseFilter.value)) {
      return false
    }
    if (onlyPr.value && !recordStore.prCountByWorkout.has(w.id)) {
      return false
    }
    return true
  })
})

// zoskupenie podla mesiaca, sorted uz je od najnovsieho takze poradie sedi
const groups = computed(() => {
  const result = []
  for (const workout of filtered.value) {
    const key = workout.date.slice(0, 7)
    let group = result.at(-1)
    if (!group || group.key !== key) {
      const label = new Date(key + "-01T00:00:00").toLocaleDateString("sk-SK", { month: "long", year: "numeric" })
      group = { key, label, items: [] }
      result.push(group)
    }
    group.items.push(workout)
  }
  return result
})

function resetFilters() {
  search.value = ""
  exerciseFilter.value = ""
  onlyPr.value = false
}
</script>

<template>
  <div>
    <div class="page-head">
      <div>
        <h1>Tréningy</h1>
        <p>{{ workoutStore.workouts.length }} zapísaných tréningov</p>
      </div>
      <BaseButton :to="{ name: 'workout-new' }">
        Nový tréning
      </BaseButton>
    </div>

    <div
      v-if="workoutStore.workouts.length"
      class="filters panel"
    >
      <div>
        <label for="search">Hľadať</label>
        <input
          id="search"
          v-model="search"
          type="text"
          placeholder="názov alebo poznámka"
        >
      </div>
      <div>
        <label for="exercise-filter">Cvik</label>
        <select
          id="exercise-filter"
          v-model="exerciseFilter"
        >
          <option value="">
            Všetky cviky
          </option>
          <option
            v-for="exercise in exerciseStore.sortedByName"
            :key="exercise.id"
            :value="exercise.id"
          >
            {{ exercise.name }}
          </option>
        </select>
      </div>
      <label class="checkbox">
        <input
          v-model="onlyPr"
          type="checkbox"
        >
        len s rekordom
      </label>
    </div>

    <EmptyState
      v-if="!workoutStore.workouts.length"
      title="Žiadne tréningy"
      text="Začni tým, že si zapíšeš dnešný tréning."
    >
      <BaseButton :to="{ name: 'workout-new' }">
        Zapísať tréning
      </BaseButton>
    </EmptyState>

    <EmptyState
      v-else-if="!filtered.length"
      title="Filtru nevyhovuje žiadny tréning"
    >
      <BaseButton
        variant="secondary"
        @click="resetFilters"
      >
        Zrušiť filter
      </BaseButton>
    </EmptyState>

    <section
      v-for="group in groups"
      :key="group.key"
      class="month"
    >
      <h2 class="month-title">
        {{ group.label }}
        <span class="muted num">({{ group.items.length }})</span>
      </h2>
      <div class="cards">
        <WorkoutCard
          v-for="workout in group.items"
          :key="workout.id"
          :workout="workout"
          :pr-count="recordStore.prCountByWorkout.get(workout.id) ?? 0"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.filters {
  display: grid;
  grid-template-columns: 2fr 2fr auto;
  gap: 16px;
  align-items: end;
  margin-bottom: 24px;
  padding: 14px 16px;
}

.checkbox {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 400;
  font-size: 0.95rem;
  margin: 0 0 8px;
  white-space: nowrap;
}

.checkbox input {
  width: auto;
}

.month {
  margin-bottom: 28px;
}

.month-title {
  text-transform: capitalize;
  font-size: 1rem;
  border-bottom: 1px solid var(--line);
  padding-bottom: 6px;
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 12px;
}

@media (max-width: 640px) {
  .filters {
    grid-template-columns: 1fr;
  }
}
</style>
