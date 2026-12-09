<script setup>
import { computed } from "vue"
import { Line } from "vue-chartjs"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler
} from "chart.js"

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler)

const props = defineProps({
  // [{ label: "1. 11.", value: 80, isPr: true }]
  points: {
    type: Array,
    required: true
  },
  label: {
    type: String,
    default: "Váha"
  },
  unit: {
    type: String,
    default: "kg"
  }
})

const ACCENT = "#e8590c"
const INK = "#1d1d1b"

const chartData = computed(() => ({
  labels: props.points.map((p) => p.label),
  datasets: [
    {
      label: props.label,
      data: props.points.map((p) => p.value),
      borderColor: INK,
      borderWidth: 2,
      backgroundColor: "rgba(232, 89, 12, 0.08)",
      fill: true,
      tension: 0.25,
      // PR body su oranzove a vacsie
      pointBackgroundColor: props.points.map((p) => (p.isPr ? ACCENT : INK)),
      pointRadius: props.points.map((p) => (p.isPr ? 6 : 3)),
      pointHoverRadius: 7
    }
  ]
}))

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    tooltip: {
      callbacks: {
        label: (ctx) => {
          const point = props.points[ctx.dataIndex]
          return `${ctx.parsed.y} ${props.unit}${point.isPr ? " (PR)" : ""}`
        }
      }
    }
  },
  scales: {
    y: {
      ticks: { callback: (value) => `${value} ${props.unit}` },
      grid: { color: "#ebe8e0" }
    },
    x: {
      grid: { display: false }
    }
  }
}))
</script>

<template>
  <div class="chart-wrap">
    <Line
      :data="chartData"
      :options="chartOptions"
    />
  </div>
</template>

<style scoped>
.chart-wrap {
  position: relative;
  height: 300px;
}
</style>
