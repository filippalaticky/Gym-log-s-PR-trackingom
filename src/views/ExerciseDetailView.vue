<script setup>
import { ref, computed } from "vue"
import { useExerciseStore } from "@/stores/exercises"
import { useRecordStore } from "@/stores/records"
import { formatDate } from "@/utils/helpers"
import StatCard from "@/components/StatCard.vue"
import ProgressChart from "@/components/ProgressChart.vue"
import EmptyState from "@/components/EmptyState.vue"
import BaseButton from "@/components/BaseButton.vue"

const props = defineProps({
  id: {
    type: String,
    required: true
  }
})

const exerciseStore = useExerciseStore()
const recordStore = useRecordStore()

const exercise = computed(() => exerciseStore.byId.get(props.id))
const history = computed(() => recordStore.historyFor(props.id))
const best = computed(() => recordStore.bestFor(props.id))
const prCount = computed(() => history.value.filter((h) => h.isPr).length)

const metric = ref("weight")
const metrics = [
  { value: "weight", label: "Max váha" },
  { value: "e1rm", label: "Odhad 1RM" }
]

const chartPoints = computed(() =>
  history.value.map((h) => ({
    label: new Date(h.date + "T00:00:00").toLocaleDateString("sk-SK", { day: "numeric", month: "numeric" }),
    value: h[metric.value],
    isPr: metric.value === "weight" && h.isPr
  }))
)

const chartLabel = computed(() => metrics.find((m) => m.value === metric.value).label)

// v tabulke chcem najnovsie hore
const historyDesc = computed(() => [...history.value].reverse())
</script>

<template>
  <EmptyState
    v-if="!exercise"
    title="Cvik neexistuje"
  >
    <BaseButton :to="{ name: 'exercises' }">
      Späť na cviky
    </BaseButton>
  </EmptyState>

  <div v-else>
    <RouterLink
      :to="{ name: 'exercises' }"
      class="back"
    >
      ← Cviky
    </RouterLink>
    <div class="page-head">
      <div>
        <h1>{{ exercise.name }}</h1>
        <p>{{ exercise.category }}</p>
      </div>
    </div>

    <EmptyState
      v-if="!history.length"
      title="Tento cvik si ešte necvičil"
      text="Keď ho zapíšeš do tréningu, uvidíš tu graf progresu."
    >
      <BaseButton :to="{ name: 'workout-new' }">
        Zapísať tréning
      </BaseButton>
    </EmptyState>

    <template v-else>
      <div class="grid grid-4">
        <StatCard
          label="Osobný rekord"
          :value="`${best.weight} kg`"
          :hint="`× ${best.reps} · ${formatDate(best.date)}`"
          highlight
        />
        <StatCard
          label="Odhad 1RM"
          :value="`${best.e1rm} kg`"
          hint="Epleyho vzorec"
        />
        <StatCard
          label="Tréningy"
          :value="history.length"
          :hint="`prvý ${formatDate(history[0].date)}`"
        />
        <StatCard
          label="Prekonané PR"
          :value="prCount"
        />
      </div>

      <section class="panel section">
        <div class="chart-head">
          <h2>Progres</h2>
          <div
            class="toggle"
            role="radiogroup"
          >
            <label
              v-for="m in metrics"
              :key="m.value"
              :class="{ active: metric === m.value }"
            >
              <input
                v-model="metric"
                type="radio"
                name="metric"
                :value="m.value"
              >
              {{ m.label }}
            </label>
          </div>
        </div>
        <ProgressChart
          :points="chartPoints"
          :label="chartLabel"
        />
        <p
          v-if="history.length < 2"
          class="muted small"
        >
          Na čiaru v grafe treba aspoň dva tréningy.
        </p>
        <p
          v-else-if="metric === 'weight'"
          class="muted small"
        >
          Oranžové body = nový osobný rekord.
        </p>
      </section>

      <section class="section">
        <h2>História</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Dátum</th>
                <th>Najťažšia séria</th>
                <th>Odhad 1RM</th>
                <th>Série</th>
                <th />
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in historyDesc"
                :key="row.workoutId"
              >
                <td>
                  <RouterLink :to="{ name: 'workout-detail', params: { id: row.workoutId } }">
                    {{ formatDate(row.date) }}
                  </RouterLink>
                </td>
                <td class="num">
                  {{ row.weight }} kg × {{ row.reps }}
                </td>
                <td class="num muted">
                  {{ row.e1rm }} kg
                </td>
                <td class="num">
                  {{ row.sets }}
                </td>
                <td>
                  <span
                    v-if="row.isPr"
                    class="pr"
                  >PR</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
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

.chart-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 12px;
}

.chart-head h2 {
  margin: 0;
}

.toggle {
  display: flex;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
}

.toggle label {
  margin: 0;
  padding: 5px 12px;
  font-weight: 500;
  font-size: 0.85rem;
  cursor: pointer;
}

.toggle label.active {
  background: var(--ink);
  color: #fff;
}

.toggle input {
  position: absolute;
  opacity: 0;
  width: 0;
}

.small {
  font-size: 0.85rem;
  margin: 8px 0 0;
}

.table-wrap {
  overflow-x: auto;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  text-align: left;
  padding: 9px 14px;
  border-bottom: 1px solid var(--line);
  white-space: nowrap;
}

tbody tr:last-child td {
  border-bottom: none;
}

th {
  font-size: 0.78rem;
  text-transform: uppercase;
  color: var(--muted);
}

td a {
  text-decoration: none;
  font-weight: 600;
}

.pr {
  background: var(--accent);
  color: #fff;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 3px;
}
</style>
