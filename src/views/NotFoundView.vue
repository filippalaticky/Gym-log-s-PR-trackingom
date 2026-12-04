<script setup>
import EmptyState from "@/components/EmptyState.vue"
import BaseButton from "@/components/BaseButton.vue"
</script>

<template>
  <EmptyState
    title="404 – stránka neexistuje"
    text="Tadiaľto cesta nevedie."
  >
    <BaseButton :to="{ name: 'home' }">
      Na prehľad
    </BaseButton>
  </EmptyState>
</template>
