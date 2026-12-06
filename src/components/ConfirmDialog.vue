<script setup>
// open sa ovlada cez v-model, takze rodic len nastavi true/false
const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true
  },
  title: {
    type: String,
    default: "Si si istý?"
  },
  message: {
    type: String,
    default: ""
  },
  confirmText: {
    type: String,
    default: "Zmazať"
  }
})

const emit = defineEmits(["update:modelValue", "confirm"])

function close() {
  emit("update:modelValue", false)
}

function confirm() {
  emit("confirm")
  close()
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="props.modelValue"
      class="overlay"
      @click.self="close"
    >
      <div
        class="dialog"
        role="dialog"
        aria-modal="true"
      >
        <h3>{{ props.title }}</h3>
        <p
          v-if="props.message"
          class="muted"
        >
          {{ props.message }}
        </p>
        <div class="actions">
          <button
            type="button"
            class="cancel"
            @click="close"
          >
            Zrušiť
          </button>
          <button
            type="button"
            class="ok"
            @click="confirm"
          >
            {{ props.confirmText }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(29, 29, 27, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 50;
}

.dialog {
  background: var(--surface);
  border-radius: var(--radius);
  padding: 20px;
  width: 100%;
  max-width: 380px;
}

.dialog p {
  margin: 0;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 20px;
}

button {
  font: inherit;
  font-weight: 600;
  padding: 8px 14px;
  border-radius: var(--radius);
  cursor: pointer;
}

.cancel {
  background: none;
  border: 1px solid var(--line);
}

.ok {
  background: var(--danger);
  border: 1px solid var(--danger);
  color: #fff;
}
</style>
