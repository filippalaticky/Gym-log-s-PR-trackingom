<script setup>
import { ref, computed } from "vue"
import { useRecordStore } from "@/stores/records"
import { useExerciseStore } from "@/stores/exercises"
import { CATEGORIES } from "@/data/defaults"
import { formatDate } from "@/utils/helpers"
import RecordsTable from "@/components/RecordsTable.vue"
import EmptyState from "@/components/EmptyState.vue"
import BaseButton from "@/components/BaseButton.vue"

const recordStore = useRecordStore()
const exerciseStore = useExerciseStore()

const category = ref("")
const showAllPrs = ref(false)

const filteredRecords = computed(() =>
  category.value ? recordStore.records.filter((r) => r.category === category.value) : recordStore.records
)

const prTimeline = computed(() =>
  showAllPrs.value ? recordStore.recentPrs : recordStore.recentPrs.slice(0, 10)
)
</script>

<template>
  <div>
    <div class="page-head">
      <div>
        <h1>Osobné rekordy</h1>
        <p>Najťažšia séria pre každý cvik. Klikni na stĺpec pre zoradenie.</p>
      </div>
      <select
        v-model="category"
        class="category"
        aria-label="Kategória"
      >
        <option value="">
          Všetky kategórie
        </option>
        <option
          v-for="c in CATEGORIES"
          :key="c"
          :value="c"
        >
          {{ c }}
        </option>
      </select>
    </div>

    <EmptyState
      v-if="!recordStore.records.length"
      title="Zatiaľ žiadne rekordy"
      text="Rekordy sa počítajú automaticky zo zapísaných tréningov."
    >
      <BaseButton :to="{ name: 'workout-new' }">
        Zapísať tréning
      </BaseButton>
    </EmptyState>

    <template v-else>
      <RecordsTable
        v-if="filteredRecords.length"
        :records="filteredRecords"
      />
      <p
        v-else
        class="muted"
      >
        V tejto kategórii zatiaľ nič nemáš.
      </p>

      <section class="section">
        <h2>Časová os rekordov</h2>
        <p
          v-if="!prTimeline.length"
          class="muted"
        >
          Zatiaľ si neprekonal žiadny rekord.
        </p>
        <ol
          v-else
          class="timeline"
        >
          <li
            v-for="pr in prTimeline"
            :key="pr.workoutId + pr.exerciseId"
          >
            <span class="num muted nowrap">{{ formatDate(pr.date) }}</span>
            <RouterLink :to="{ name: 'exercise-detail', params: { id: pr.exerciseId } }">
              {{ exerciseStore.nameOf(pr.exerciseId) }}
            </RouterLink>
            <span class="num">
              {{ pr.previous }} → <strong>{{ pr.weight }} kg</strong>
              <span class="diff">+{{ Math.round((pr.weight - pr.previous) * 100) / 100 }}</span>
            </span>
          </li>
        </ol>
        <BaseButton
          v-if="recordStore.recentPrs.length > 10"
          variant="ghost"
          small
          @click="showAllPrs = !showAllPrs"
        >
          {{ showAllPrs ? "Zobraziť menej" : `Zobraziť všetky (${recordStore.recentPrs.length})` }}
        </BaseButton>
      </section>
    </template>
  </div>
</template>

<style scoped>
.category {
  width: auto;
  min-width: 200px;
}

.timeline {
  list-style: none;
  margin: 0;
  padding: 0 0 0 16px;
  border-left: 2px solid var(--line);
}

.timeline li {
  position: relative;
  display: grid;
  grid-template-columns: 110px 1fr auto;
  gap: 12px;
  padding: 8px 0;
}

.timeline li::before {
  content: "";
  position: absolute;
  left: -22px;
  top: 15px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--accent);
}

.timeline a {
  font-weight: 600;
  text-decoration: none;
}

.nowrap {
  white-space: nowrap;
}

.diff {
  color: var(--ok);
  font-size: 0.85rem;
  margin-left: 6px;
}

@media (max-width: 560px) {
  .timeline li {
    grid-template-columns: 1fr;
    gap: 0;
  }
}
</style>
