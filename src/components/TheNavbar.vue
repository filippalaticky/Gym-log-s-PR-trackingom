<script setup>
const links = [
  { to: { name: "home" }, label: "Prehľad" },
  { to: { name: "workouts" }, label: "Tréningy" },
  { to: { name: "exercises" }, label: "Cviky" },
  { to: { name: "records" }, label: "Rekordy" }
]
</script>

<template>
  <header class="navbar">
    <div class="container navbar-inner">
      <RouterLink
        :to="{ name: 'home' }"
        class="logo"
      >
        GYM<span>LOG</span>
      </RouterLink>
      <nav>
        <RouterLink
          v-for="link in links"
          :key="link.label"
          :to="link.to"
          class="nav-link"
        >
          {{ link.label }}
        </RouterLink>
      </nav>
      <RouterLink
        :to="{ name: 'workout-new' }"
        class="nav-add"
      >
        +<span class="nav-add-text"> Tréning</span>
      </RouterLink>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  background: var(--ink);
  color: #f2f0ea;
}

.navbar-inner {
  display: flex;
  align-items: center;
  gap: 24px;
  height: 58px;
}

.logo {
  font-family: var(--mono);
  font-weight: 700;
  letter-spacing: 1px;
  text-decoration: none;
}

.logo span {
  color: var(--accent);
}

nav {
  display: flex;
  gap: 4px;
  flex: 1;
  overflow-x: auto;
}

.nav-link {
  padding: 6px 10px;
  border-radius: var(--radius);
  text-decoration: none;
  color: #bdbab1;
  white-space: nowrap;
}

.nav-link:hover {
  color: #fff;
}

/* router-link-exact-active by na /treningy/123 nesvietil, preto obycajny active
   (okrem domovskej stranky, ta by svietila vzdy) */
.nav-link.router-link-active:not([href="#/"]),
.nav-link.router-link-exact-active {
  color: #fff;
  background: #33332f;
}

.nav-add {
  text-decoration: none;
  background: var(--accent);
  color: #fff;
  padding: 6px 12px;
  border-radius: var(--radius);
  font-weight: 600;
  white-space: nowrap;
}

.nav-add:hover {
  background: var(--accent-dark);
}

@media (max-width: 600px) {
  .navbar-inner {
    gap: 12px;
  }

  .logo,
  .nav-add-text {
    display: none;
  }

  .nav-link {
    padding: 6px 7px;
  }
}
</style>
