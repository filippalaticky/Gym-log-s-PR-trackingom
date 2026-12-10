<script setup>
import { ref, computed } from "vue"
import { useWorkoutStore } from "@/stores/workouts"
import { useExerciseStore } from "@/stores/exercises"
import { useRecordStore } from "@/stores/records"
import { formatDate, todayIso } from "@/utils/helpers"
import StatCard from "@/components/StatCard.vue"
import WorkoutCard from "@/components/WorkoutCard.vue"
import RecordsTable from "@/components/RecordsTable.vue"
import EmptyState from "@/components/EmptyState.vue"
import BaseButton from "@/components/BaseButton.vue"
import ConfirmDialog from "@/components/ConfirmDialog.vue"

const workoutStore = useWorkoutStore()
const exerciseStore = useExerciseStore()
const recordStore = useRecordStore()

const hasData = computed(() => workoutStore.workouts.length > 0)

const thisMonth = computed(() => {
  const prefix = todayIso().slice(0, 7)
  return workoutStore.workouts.filter((w) => w.date.startsWith(prefix)).length
})

const totalTons = computed(() =>
  (workoutStore.totalVolume / 1000).toLocaleString("sk-SK", { maximumFractionDigits: 1 }) + " t"
)

const lastWorkouts = computed(() => workoutStore.sorted.slice(0, 4))
const lastPrs = computed(() => recordStore.recentPrs.slice(0, 5))

const topRecords = computed(() =>
  [...recordStore.records].sort((a, b) => b.weight - a.weight).slice(0, 5)
)

// jeden dialog pre dve akcie
const dialogOpen = ref(false)
const pendingAction = ref(null)

const dialogTexts = {
  demo: { title: "Načítať ukážkové dáta?", message: "Tvoje doterajšie tréningy sa prepíšu.", confirm: "Načítať" },
  clear: { title: "Vymazať všetko?", message: "Zmažú sa všetky tréningy aj vlastné cviky. Nedá sa to vrátiť.", confirm: "Vymazať" }
}

function ask(action) {
  pendingAction.value = action
  dialogOpen.value = true
}

function loadDemo() {
  exerciseStore.ensureDefaults()
  workoutStore.loadDemo()
}

function runAction() {
  if (pendingAction.value === "demo") loadDemo()
  if (pendingAction.value === "clear") {
    workoutStore.clearAll()
    exerciseStore.reset()
  }
}
</script>

<template>
  <div>
    <div class="page-head">
      <div>
        <h1>Prehľad</h1>
        <p>Tvoje tréningy a osobné rekordy na jednom mieste.</p>
      </div>
      <BaseButton :to="{ name: 'workout-new' }">
        Zapísať tréning
      </BaseButton>
    </div>

    <EmptyState
      v-if="!hasData"
      title="Zatiaľ tu nie je žiadny tréning"
      text="Zapíš prvý tréning, alebo si načítaj ukážkové dáta (8 týždňov push/pull/legs)."
    >
      <BaseButton :to="{ name: 'workout-new' }">
        Prvý tréning
      </BaseButton>
      <BaseButton
        variant="secondary"
        @click="loadDemo"
      >
        Ukážkové dáta
      </BaseButton>
    </EmptyState>

    <template v-else>
      <div class="grid grid-4">
        <StatCard
          label="Tréningy"
          :value="workoutStore.workouts.length"
          hint="celkovo"
        />
        <StatCard
          label="Tento mesiac"
          :value="thisMonth"
          hint="tréningov"
        />
        <StatCard
          label="Zdvihnuté"
          :value="totalTons"
          hint="celkový objem"
        />
        <StatCard
          label="Rekordy"
          :value="recordStore.recentPrs.length"
          hint="prekonaných PR"
          highlight
        />
      </div>

      <div class="grid grid-2 section">
        <section>
          <div class="section-head">
            <h2>Posledné tréningy</h2>
            <RouterLink :to="{ name: 'workouts' }">
              Všetky →
            </RouterLink>
          </div>
          <div class="list">
            <WorkoutCard
              v-for="workout in lastWorkouts"
              :key="workout.id"
              :workout="workout"
              :pr-count="recordStore.prCountByWorkout.get(workout.id) ?? 0"
            />
          </div>
        </section>

        <section>
          <div class="section-head">
            <h2>Nové rekordy</h2>
            <RouterLink :to="{ name: 'records' }">
              Rekordy →
            </RouterLink>
          </div>
          <ul
            v-if="lastPrs.length"
            class="pr-list panel"
          >
            <li
              v-for="pr in lastPrs"
              :key="pr.workoutId + pr.exerciseId"
            >
              <div>
                <RouterLink :to="{ name: 'exercise-detail', params: { id: pr.exerciseId } }">
                  {{ exerciseStore.nameOf(pr.exerciseId) }}
                </RouterLink>
                <span class="muted pr-date">{{ formatDate(pr.date) }}</span>
              </div>
              <span class="num">
                <span class="muted">{{ pr.previous }} →&nbsp;</span>
                <strong>{{ pr.weight }} kg</strong>
              </span>
            </li>
          </ul>
          <p
            v-else
            class="muted"
          >
            Ešte žiadny prekonaný rekord. Prvý zápis cviku sa berie ako základ.
          </p>

          <h2 class="section">
            Najťažšie zdvihy
          </h2>
          <RecordsTable
            :records="topRecords"
            compact
          />
        </section>
      </div>
    </template>

    <section class="section data-section">
      <h2>Dáta</h2>
      <p class="muted">
        Všetko sa ukladá v prehliadači (localStorage), takže po zatvorení stránky nič nezmizne.
      </p>
      <div class="data-actions">
        <BaseButton
          variant="secondary"
          small
          @click="ask('demo')"
        >
          Načítať ukážkové dáta
        </BaseButton>
        <BaseButton
          variant="danger"
          small
          @click="ask('clear')"
        >
          Vymazať všetko
        </BaseButton>
      </div>
    </section>

    <ConfirmDialog
      v-if="pendingAction"
      v-model="dialogOpen"
      :title="dialogTexts[pendingAction].title"
      :message="dialogTexts[pendingAction].message"
      :confirm-text="dialogTexts[pendingAction].confirm"
      @confirm="runAction"
    />
  </div>
</template>

<style scoped>
.section-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}

.section-head a {
  font-size: 0.9rem;
  color: var(--muted);
}

.list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pr-list {
  list-style: none;
  margin: 0;
  padding: 4px 16px;
}

.pr-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid var(--line);
}

.pr-list li:last-child {
  border-bottom: none;
}

.pr-list a {
  font-weight: 600;
  text-decoration: none;
}

.pr-date {
  display: block;
  font-size: 0.8rem;
}

.data-section {
  border-top: 1px solid var(--line);
  padding-top: 20px;
}

.data-actions {
  display: flex;
  gap: 8px;
}
</style>
