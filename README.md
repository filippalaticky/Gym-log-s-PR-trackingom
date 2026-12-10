# Gym log

Webová aplikácia na evidenciu tréningov – zapisuješ cviky, série a váhy a appka sama počíta osobné rekordy (PR) a zobrazuje progres v grafoch.
## Technológie

- Vue 3 (Composition API, `<script setup>`)
- Vue Router 4 (hash history kvôli GitHub Pages)
- Pinia (setup stores)
- Chart.js + vue-chartjs (grafy)
- Vite, ESLint + eslint-plugin-vue
- dáta sa ukladajú do localStorage

## Spustenie

```bash
npm install
npm run dev      # vývojový server
npm run build    # produkčný build do dist/
npm run lint     # kontrola kódu
```

## Stránky (routes)

| Cesta | Popis |
|---|---|
| `/` | prehľad – štatistiky, posledné tréningy a rekordy |
| `/treningy` | zoznam tréningov s filtrom, zoskupené podľa mesiacov |
| `/treningy/novy` | nový tréning (`?from=id` = zopakovať starší tréning) |
| `/treningy/:id` | detail tréningu |
| `/treningy/:id/upravit` | úprava tréningu |
| `/cviky` | zoznam cvikov, pridanie vlastného cviku |
| `/cviky/:id` | detail cviku – graf progresu a história |
| `/rekordy` | tabuľka osobných rekordov a časová os |

## Štruktúra

```
src/
  components/   znovupoužiteľné komponenty
  views/        stránky pre router
  stores/       Pinia – workouts, exercises, records
  router/       definícia routes
  utils/        pomocné funkcie (1RM, objem, dátumy, localStorage)
  data/         predvolené cviky a ukážkové dáta
```

### Komponenty

- `TheNavbar` – horná navigácia
- `BaseButton` – tlačidlo, s `to` sa vykreslí ako RouterLink
- `StatCard` – kartička s číslom (prehľad, detail tréningu, detail cviku)
- `WorkoutCard` – náhľad tréningu v zozname
- `ExerciseBlock` – cvik vo formulári, obsahuje `SetRow` (v-model cez props/emit)
- `SetRow` – jedna séria (váha × opakovania)
- `ProgressChart` – čiarový graf, PR body sú zvýraznené
- `RecordsTable` – tabuľka rekordov so zoraďovaním
- `ConfirmDialog` – potvrdzovacie okno (v-model, Teleport)
- `EmptyState` – prázdny stav so slotom na tlačidlá

### Store

- `workouts` – tréningy, CRUD, celkový objem
- `exercises` – zoznam cvikov, `byId` ako Map na rýchle hľadanie
- `records` – rekordy sa neukladajú, ale počítajú z tréningov jedným prechodom (computed). Keď sa tréning upraví alebo zmaže, rekordy sa prepočítajú samy.

PR = vyššia maximálna váha než v predchádzajúcich tréningoch daného cviku. Odhad 1RM sa počíta Epleyho vzorcom `váha × (1 + opakovania / 30)`.

## Nasadenie na GitHub Pages

V repozitári je workflow `.github/workflows/deploy.yml`. Stačí v *Settings → Pages → Source* zvoliť **GitHub Actions** a pushnúť do `main`.
