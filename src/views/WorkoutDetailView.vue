<script setup>
import { ref, computed } from "vue"
import { useRouter } from "vue-router"
import { useWorkoutStore } from "@/stores/workouts"
import { useExerciseStore } from "@/stores/exercises"
import { useRecordStore } from "@/stores/records"
import { formatDate, formatKg, workoutVolume, countSets, estimate1rm } from "@/utils/helpers"
import StatCard from "@/components/StatCard.vue"
import BaseButton from "@/components/BaseButton.vue"
import EmptyState from "@/components/EmptyState.vue"
import ConfirmDialog from "@/components/ConfirmDialog.vue"

const props = defineProps({
  id: {
    type: String,
    required: true
  }
})

const router = useRouter()
const workoutStore = useWorkoutStore()
const exerciseStore = useExerciseStore()
const recordStore = useRecordStore()

const workout = computed(() => workoutStore.getById(props.id))
const prIds = computed(() => recordStore.prExercisesIn(props.id))
const confirmOpen = ref(false)

// najlepsia seria v kazdom cviku (podla odhadu 1RM) sa v tabulke zvyrazni
const entries = computed(() =>
  workout.value.exercises.map((entry) => {
    let bestIndex = 0
    entry.sets.forEach((set, i) => {
      const best = entry.sets[bestIndex]
      if (estimate1rm(set.weight, set.reps) > estimate1rm(best.weight, best.reps)) bestIndex = i
    })
    return {
      ...entry,
      name: exerciseStore.nameOf(entry.exerciseId),
      isPr: prIds.value.includes(entry.exerciseId),
      bestIndex
    }
  })
)

function remove() {
  workoutStore.removeWorkout(props.id)
  router.push({ name: "workouts" })
}
</script>

<template>
  <EmptyState
    v-if="!workout"
    title="Tréning sa nenašiel"
    text="Možno bol zmazaný, alebo je zlý odkaz."
  >
    <BaseButton :to="{ name: 'workouts' }">
      Späť na tréningy
    </BaseButton>
  </EmptyState>

  <div v-else>
    <RouterLink
      :to="{ name: 'workouts' }"
      class="back"
    >
      ← Tréningy
    </RouterLink>

    <div class="page-head">
      <div>
        <h1>{{ workout.name || "Tréning" }}</h1>
        <p>{{ formatDate(workout.date, true) }}</p>
      </div>
      <div class="actions">
        <BaseButton
          variant="secondary"
          :to="{ name: 'workout-new', query: { from: workout.id } }"
        >
          Zopakovať
        </BaseButton>
        <BaseButton
          variant="secondary"
          :to="{ name: 'workout-edit', params: { id: workout.id } }"
        >
          Upraviť
        </BaseButton>
        <BaseButton
          variant="danger"
          @click="confirmOpen = true"
        >
          Zmazať
        </BaseButton>
      </div>
    </div>

    <p
      v-if="workout.note"
      class="note panel"
    >
      {{ workout.note }}
    </p>

    <div class="grid grid-4">
      <StatCard
        label="Cviky"
        :value="workout.exercises.length"
      />
      <StatCard
        label="Série"
        :value="countSets(workout)"
      />
      <StatCard
        label="Objem"
        :value="formatKg(workoutVolume(workout))"
      />
      <StatCard
        label="Nové PR"
        :value="prIds.length"
        :highlight="prIds.length > 0"
      />
    </div>

    <div class="entries section">
      <div
        v-for="entry in entries"
        :key="entry.id"
        class="entry panel"
      >
        <div class="entry-head">
          <RouterLink :to="{ name: 'exercise-detail', params: { id: entry.exerciseId } }">
            {{ entry.name }}
          </RouterLink>
          <span
            v-if="entry.isPr"
            class="pr"
          >NOVÝ REKORD</span>
        </div>
        <table>
          <thead>
            <tr>
              <th>Séria</th>
              <th>Váha</th>
              <th>Opak.</th>
              <th>Odhad 1RM</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(set, i) in entry.sets"
              :key="set.id"
              :class="{ best: i === entry.bestIndex }"
            >
              <td class="num">
                {{ i + 1 }}
              </td>
              <td class="num">
                {{ set.weight }} kg
              </td>
              <td class="num">
                {{ set.reps }}
              </td>
              <td class="num muted">
                {{ estimate1rm(set.weight, set.reps) }} kg
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <ConfirmDialog
      v-model="confirmOpen"
      title="Zmazať tréning?"
      :message="`${workout.name || 'Tréning'} z ${formatDate(workout.date)} sa natrvalo odstráni.`"
      @confirm="remove"
    />
  </div>
</template>

<style scoped>
.back {
  display: inline-block;
  color: var(--muted);
  text-decoration: none;
  font-size: 0.9rem;
  margin-bottom: 8px;
}

.actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.note {
  margin: 0 0 16px;
  white-space: pre-line;
  border-left: 4px solid var(--line);
}

.entries {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 14px;
}

.entry {
  padding: 14px 16px;
}

.entry-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.entry-head a {
  font-weight: 700;
  text-decoration: none;
}

.entry-head a:hover {
  color: var(--accent);
}

.pr {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  color: #fff;
  background: var(--accent);
  padding: 2px 6px;
  border-radius: 3px;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

th {
  text-align: left;
  font-size: 0.75rem;
  color: var(--muted);
  font-weight: 600;
  padding: 4px 0;
}

td {
  padding: 5px 0;
  border-top: 1px solid var(--line);
}

tr.best td {
  font-weight: 700;
}

tr.best td:first-child::after {
  content: " ★";
  color: var(--accent);
}
</style>
