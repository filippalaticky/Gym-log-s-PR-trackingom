<script setup>
import { ref, computed } from "vue"
import { formatDate } from "@/utils/helpers"

const props = defineProps({
  records: {
    type: Array,
    required: true
  },
  // compact = bez kategorie a datumu, bez triedenia (napr. na prehlade)
  compact: {
    type: Boolean,
    default: false
  }
})

const sortKey = ref("name")
const sortAsc = ref(true)

const columns = computed(() => {
  const all = [
    { key: "name", label: "Cvik" },
    { key: "category", label: "Kategória", full: true },
    { key: "weight", label: "Max váha" },
    { key: "e1rm", label: "Odhad 1RM" },
    { key: "date", label: "Dátum", full: true }
  ]
  return props.compact ? all.filter((c) => !c.full) : all
})

const rows = computed(() => {
  if (props.compact) return props.records
  const dir = sortAsc.value ? 1 : -1
  return [...props.records].sort((a, b) => {
    const x = a[sortKey.value]
    const y = b[sortKey.value]
    if (typeof x === "number") return (x - y) * dir
    return String(x).localeCompare(String(y), "sk") * dir
  })
})

function sortBy(key) {
  if (props.compact) return
  if (sortKey.value === key) {
    sortAsc.value = !sortAsc.value
  } else {
    sortKey.value = key
    // cisla chcem defaultne od najvacsieho
    sortAsc.value = key === "name" || key === "category"
  }
}

function arrow(key) {
  if (props.compact || sortKey.value !== key) return ""
  return sortAsc.value ? " ↑" : " ↓"
}
</script>

<template>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th
            v-for="col in columns"
            :key="col.key"
            :class="{ sortable: !compact }"
            @click="sortBy(col.key)"
          >
            {{ col.label }}{{ arrow(col.key) }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in rows"
          :key="row.exerciseId"
        >
          <td>
            <RouterLink :to="{ name: 'exercise-detail', params: { id: row.exerciseId } }">
              {{ row.name }}
            </RouterLink>
          </td>
          <td v-if="!compact">
            {{ row.category }}
          </td>
          <td class="num strong">
            {{ row.weight }} kg <span class="muted">× {{ row.reps }}</span>
          </td>
          <td class="num">
            {{ row.e1rm }} kg
          </td>
          <td
            v-if="!compact"
            class="num muted"
          >
            {{ formatDate(row.date) }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-wrap {
  overflow-x: auto;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.95rem;
}

th,
td {
  text-align: left;
  padding: 10px 14px;
  border-bottom: 1px solid var(--line);
  white-space: nowrap;
}

tbody tr:last-child td {
  border-bottom: none;
}

th {
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--muted);
  user-select: none;
}

th.sortable {
  cursor: pointer;
}

th.sortable:hover {
  color: var(--ink);
}

td a {
  font-weight: 600;
  text-decoration: none;
}

td a:hover {
  color: var(--accent);
}

.strong {
  font-weight: 700;
}
</style>
