<script setup>
defineProps({
  title: {
    type: String,
    required: true
  },
  text: {
    type: String,
    default: ""
  }
})
</script>

<template>
  <div class="empty">
    <p class="empty-title">
      {{ title }}
    </p>
    <p
      v-if="text"
      class="empty-text"
    >
      {{ text }}
    </p>
    <div
      v-if="$slots.default"
      class="empty-actions"
    >
      <slot />
    </div>
  </div>
</template>

<style scoped>
.empty {
  border: 2px dashed var(--line);
  border-radius: var(--radius);
  padding: 32px 20px;
  text-align: center;
}

.empty-title {
  font-weight: 600;
  margin: 0;
}

.empty-text {
  color: var(--muted);
  margin: 6px 0 0;
}

.empty-actions {
  margin-top: 16px;
  display: flex;
  gap: 8px;
  justify-content: center;
  flex-wrap: wrap;
}
</style>
