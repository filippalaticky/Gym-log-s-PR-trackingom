<script setup>
// jedna seria v formulari - nemeni props priamo, posiela novy objekt cez emit
const props = defineProps({
  modelValue: {
    type: Object,
    required: true
  },
  index: {
    type: Number,
    required: true
  },
  removable: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(["update:modelValue", "remove"])

function update(field, value) {
  emit("update:modelValue", {
    ...props.modelValue,
    [field]: value === "" ? null : Number(value)
  })
}
</script>

<template>
  <div class="set-row">
    <span class="set-index num">{{ index + 1 }}.</span>
    <div class="field">
      <input
        type="number"
        min="0"
        step="0.5"
        inputmode="decimal"
        placeholder="0"
        :value="props.modelValue.weight"
        :aria-label="`Váha série ${index + 1}`"
        @input="update('weight', $event.target.value)"
      >
      <span>kg</span>
    </div>
    <span class="times">×</span>
    <div class="field">
      <input
        type="number"
        min="1"
        step="1"
        inputmode="numeric"
        placeholder="0"
        :value="props.modelValue.reps"
        :aria-label="`Opakovania série ${index + 1}`"
        @input="update('reps', $event.target.value)"
      >
      <span>opak.</span>
    </div>
    <button
      type="button"
      class="remove"
      :disabled="!removable"
      title="Odstrániť sériu"
      @click="emit('remove')"
    >
      ✕
    </button>
  </div>
</template>

<style scoped>
.set-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.set-index {
  width: 24px;
  color: var(--muted);
  font-size: 0.85rem;
}

.field {
  display: flex;
  align-items: center;
  gap: 6px;
}

.field input {
  width: 90px;
  font-family: var(--mono);
}

.field span,
.times {
  color: var(--muted);
  font-size: 0.85rem;
}

.remove {
  margin-left: auto;
  background: none;
  border: none;
  color: var(--muted);
  cursor: pointer;
  font-size: 1rem;
  padding: 4px 8px;
}

.remove:hover:not(:disabled) {
  color: var(--danger);
}

.remove:disabled {
  visibility: hidden;
}

@media (max-width: 480px) {
  .field input {
    width: 70px;
  }
}
</style>
