<script setup>
import SetRow from "./SetRow.vue"
import { createId } from "@/utils/helpers"

const props = defineProps({
  modelValue: {
    type: Object,
    required: true
  },
  exercises: {
    type: Array,
    required: true
  },
  index: {
    type: Number,
    required: true
  }
})

const emit = defineEmits(["update:modelValue", "remove"])

function emitSets(sets) {
  emit("update:modelValue", { ...props.modelValue, sets })
}

function changeExercise(exerciseId) {
  emit("update:modelValue", { ...props.modelValue, exerciseId })
}

function updateSet(i, newSet) {
  const sets = [...props.modelValue.sets]
  sets[i] = newSet
  emitSets(sets)
}

// nova seria skopiruje hodnoty z poslednej, aby sa nemuselo vsetko pisat znova
function addSet() {
  const last = props.modelValue.sets.at(-1)
  emitSets([
    ...props.modelValue.sets,
    { id: createId(), weight: last?.weight ?? null, reps: last?.reps ?? null }
  ])
}

function removeSet(i) {
  emitSets(props.modelValue.sets.filter((_, idx) => idx !== i))
}
</script>

<template>
  <div class="block">
    <div class="block-head">
      <span class="block-index num">#{{ index + 1 }}</span>
      <select
        :value="props.modelValue.exerciseId"
        aria-label="Cvik"
        @change="changeExercise($event.target.value)"
      >
        <option
          value=""
          disabled
        >
          Vyber cvik…
        </option>
        <option
          v-for="exercise in exercises"
          :key="exercise.id"
          :value="exercise.id"
        >
          {{ exercise.name }}
        </option>
      </select>
      <button
        type="button"
        class="remove-block"
        @click="emit('remove')"
      >
        Odstrániť
      </button>
    </div>

    <div class="sets">
      <SetRow
        v-for="(set, i) in props.modelValue.sets"
        :key="set.id"
        :model-value="set"
        :index="i"
        :removable="props.modelValue.sets.length > 1"
        @update:model-value="updateSet(i, $event)"
        @remove="removeSet(i)"
      />
    </div>

    <button
      type="button"
      class="add-set"
      @click="addSet"
    >
      + séria
    </button>
  </div>
</template>

<style scoped>
.block {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 14px 16px;
}

.block-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.block-index {
  color: var(--accent);
  font-weight: 700;
}

.block-head select {
  flex: 1;
  font-weight: 600;
}

.remove-block {
  background: none;
  border: none;
  color: var(--muted);
  font: inherit;
  font-size: 0.85rem;
  cursor: pointer;
}

.remove-block:hover {
  color: var(--danger);
}

.sets {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.add-set {
  margin-top: 10px;
  background: none;
  border: 1px dashed var(--line);
  border-radius: var(--radius);
  width: 100%;
  padding: 6px;
  font: inherit;
  font-size: 0.9rem;
  color: var(--muted);
  cursor: pointer;
}

.add-set:hover {
  border-color: var(--accent);
  color: var(--accent);
}
</style>
