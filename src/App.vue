<script setup>
import TheNavbar from "@/components/TheNavbar.vue"
</script>

<template>
  <TheNavbar />
  <main class="container">
    <RouterView :key="$route.fullPath" />
  </main>
  <footer class="app-footer container">
    Gym log · Frontendové technológie
  </footer>
</template>

<style scoped>
main {
  padding-top: 28px;
  padding-bottom: 48px;
  min-height: calc(100vh - 120px);
}

.app-footer {
  padding-top: 16px;
  padding-bottom: 24px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 0.85rem;
}
</style>
