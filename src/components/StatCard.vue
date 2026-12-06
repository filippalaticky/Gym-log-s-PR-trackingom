<script setup>
defineProps({
  label: {
    type: String,
    required: true
  },
  value: {
    type: [String, Number],
    required: true
  },
  hint: {
    type: String,
    default: ""
  },
  highlight: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <div
    class="stat"
    :class="{ 'stat-highlight': highlight }"
  >
    <span class="stat-label">{{ label }}</span>
    <strong class="stat-value num">{{ value }}</strong>
    <span
      v-if="hint"
      class="stat-hint"
    >{{ hint }}</span>
  </div>
</template>

<style scoped>
.stat {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.stat-highlight {
  border-left: 4px solid var(--accent);
}

.stat-label {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--muted);
}

.stat-value {
  font-size: 1.5rem;
}

.stat-hint {
  font-size: 0.85rem;
  color: var(--muted);
}
</style>
