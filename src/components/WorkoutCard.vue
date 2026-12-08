<script setup>
import { computed } from "vue"
import { useExerciseStore } from "@/stores/exercises"
import { formatDate, formatKg, workoutVolume, countSets } from "@/utils/helpers"

const props = defineProps({
  workout: {
    type: Object,
    required: true
  },
  prCount: {
    type: Number,
    default: 0
  }
})

const exerciseStore = useExerciseStore()

const exerciseNames = computed(() =>
  props.workout.exercises.map((e) => exerciseStore.nameOf(e.exerciseId)).join(", ")
)
const volume = computed(() => formatKg(workoutVolume(props.workout)))
const sets = computed(() => countSets(props.workout))
</script>

<template>
  <RouterLink
    :to="{ name: 'workout-detail', params: { id: workout.id } }"
    class="card"
  >
    <div class="card-top">
      <span class="date num">{{ formatDate(workout.date) }}</span>
      <span
        v-if="prCount > 0"
        class="pr"
      >PR × {{ prCount }}</span>
    </div>
    <h3>{{ workout.name || "Tréning" }}</h3>
    <p class="exercises">
      {{ exerciseNames }}
    </p>
    <div class="meta num">
      <span>{{ workout.exercises.length }} cviky</span>
      <span>{{ sets }} sérií</span>
      <span>{{ volume }}</span>
    </div>
  </RouterLink>
</template>

<style scoped>
.card {
  display: block;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 14px 16px;
  text-decoration: none;
  transition: border-color 0.15s;
}

.card:hover {
  border-color: var(--ink);
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.date {
  font-size: 0.85rem;
  color: var(--muted);
}

.pr {
  background: var(--accent);
  color: #fff;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 3px;
}

h3 {
  margin: 4px 0 4px;
  font-size: 1.05rem;
}

.exercises {
  margin: 0;
  font-size: 0.9rem;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.meta {
  display: flex;
  gap: 14px;
  margin-top: 10px;
  font-size: 0.8rem;
}
</style>
