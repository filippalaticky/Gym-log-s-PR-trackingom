<script setup>
import { ref, computed } from "vue"
import { useRouter, useRoute } from "vue-router"
import { useWorkoutStore } from "@/stores/workouts"
import { useExerciseStore } from "@/stores/exercises"
import { createId, todayIso } from "@/utils/helpers"
import ExerciseBlock from "@/components/ExerciseBlock.vue"
import BaseButton from "@/components/BaseButton.vue"
import EmptyState from "@/components/EmptyState.vue"

// rovnaky view na novy aj upravu - pri uprave pride id z routy
const props = defineProps({
  id: {
    type: String,
    default: null
  }
})

const router = useRouter()
const route = useRoute()
const workoutStore = useWorkoutStore()
const exerciseStore = useExerciseStore()

const isEdit = computed(() => props.id !== null)
const original = props.id ? workoutStore.getById(props.id) : null
const notFound = isEdit.value && !original

function emptyEntry() {
  return { id: createId(), exerciseId: "", sets: [{ id: createId(), weight: null, reps: null }] }
}

// kopia, aby sa store nemenil kym sa neklikne Ulozit
function copyOf(workout) {
  return JSON.parse(JSON.stringify(workout))
}

function createDraft() {
  if (original) return copyOf(original)

  // "zopakovat trening" -> /treningy/novy?from=id
  const template = route.query.from ? workoutStore.getById(route.query.from) : null
  if (template) {
    const copy = copyOf(template)
    copy.exercises.forEach((entry) => {
      entry.id = createId()
      entry.sets.forEach((set) => (set.id = createId()))
    })
    return { name: copy.name, date: todayIso(), note: "", exercises: copy.exercises }
  }

  return { name: "", date: todayIso(), note: "", exercises: [emptyEntry()] }
}

const draft = ref(createDraft())
const error = ref("")

function addEntry() {
  draft.value.exercises.push(emptyEntry())
}

function removeEntry(index) {
  draft.value.exercises.splice(index, 1)
}

function validate() {
  const { date, exercises } = draft.value
  if (!date) return "Vyplň dátum."
  if (exercises.length === 0) return "Pridaj aspoň jeden cvik."

  const used = new Set()
  for (const [i, entry] of exercises.entries()) {
    if (!entry.exerciseId) return `Pri cviku #${i + 1} nie je vybraný cvik.`
    if (used.has(entry.exerciseId)) {
      return `${exerciseStore.nameOf(entry.exerciseId)} je v tréningu dvakrát, daj série pod jeden cvik.`
    }
    used.add(entry.exerciseId)

    for (const set of entry.sets) {
      if (set.weight === null || set.weight < 0) return `Skontroluj váhu pri cviku #${i + 1}.`
      if (!set.reps || set.reps < 1 || !Number.isInteger(set.reps)) {
        return `Skontroluj opakovania pri cviku #${i + 1} (celé číslo aspoň 1).`
      }
    }
  }
  return ""
}

function save() {
  error.value = validate()
  if (error.value) return

  const data = { ...draft.value, name: draft.value.name.trim(), note: draft.value.note.trim() }

  let id = props.id
  if (isEdit.value) {
    workoutStore.updateWorkout(id, data)
  } else {
    id = workoutStore.addWorkout(data)
  }
  router.push({ name: "workout-detail", params: { id } })
}

function cancel() {
  if (isEdit.value) router.push({ name: "workout-detail", params: { id: props.id } })
  else router.push({ name: "workouts" })
}
</script>

<template>
  <EmptyState
    v-if="notFound"
    title="Tréning sa nenašiel"
    text="Možno bol medzitým zmazaný."
  >
    <BaseButton :to="{ name: 'workouts' }">
      Späť na tréningy
    </BaseButton>
  </EmptyState>

  <form
    v-else
    class="workout-form"
    @submit.prevent="save"
  >
    <div class="page-head">
      <h1>{{ isEdit ? "Upraviť tréning" : "Nový tréning" }}</h1>
    </div>

    <div class="panel basics">
      <div>
        <label for="name">Názov</label>
        <input
          id="name"
          v-model="draft.name"
          type="text"
          placeholder="napr. Push, Nohy, Full body"
          maxlength="40"
        >
      </div>
      <div>
        <label for="date">Dátum</label>
        <input
          id="date"
          v-model="draft.date"
          type="date"
          :max="todayIso()"
        >
      </div>
      <div class="full">
        <label for="note">Poznámka</label>
        <textarea
          id="note"
          v-model="draft.note"
          rows="2"
          placeholder="ako sa cítiš, čo nabudúce zmeniť…"
        />
      </div>
    </div>

    <h2 class="section">
      Cviky
    </h2>
    <div class="blocks">
      <ExerciseBlock
        v-for="(entry, i) in draft.exercises"
        :key="entry.id"
        v-model="draft.exercises[i]"
        :index="i"
        :exercises="exerciseStore.sortedByName"
        @remove="removeEntry(i)"
      />
    </div>

    <BaseButton
      variant="secondary"
      class="add-entry"
      @click="addEntry"
    >
      + Pridať cvik
    </BaseButton>
    <p class="muted hint">
      Chýba ti cvik? Pridáš ho v sekcii <RouterLink :to="{ name: 'exercises' }">Cviky</RouterLink>.
    </p>

    <p
      v-if="error"
      class="form-error"
    >
      {{ error }}
    </p>

    <div class="form-actions">
      <BaseButton type="submit">
        {{ isEdit ? "Uložiť zmeny" : "Uložiť tréning" }}
      </BaseButton>
      <BaseButton
        variant="ghost"
        @click="cancel"
      >
        Zrušiť
      </BaseButton>
    </div>
  </form>
</template>

<style scoped>
.workout-form {
  max-width: 680px;
}

.basics {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 14px;
}

.basics .full {
  grid-column: 1 / -1;
}

textarea {
  resize: vertical;
}

.blocks {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.add-entry {
  margin-top: 12px;
}

.hint {
  font-size: 0.85rem;
}

.form-actions {
  display: flex;
  gap: 8px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}

@media (max-width: 560px) {
  .basics {
    grid-template-columns: 1fr;
  }
}
</style>
