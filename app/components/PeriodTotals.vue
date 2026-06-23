<script setup lang="ts">
import type { PeriodTotal } from '~~/shared/types'
import {
  formatDistance,
  formatHours,
  formatElevation,
} from '~/utils/format'

const props = defineProps<{ ytd: PeriodTotal }>()

const items = computed(() => [
  { label: 'Activités', value: props.ytd.count.toLocaleString('fr-FR') },
  { label: 'Distance', value: formatDistance(props.ytd.distance) },
  { label: 'Temps', value: formatHours(props.ytd.movingTime) },
  { label: 'Dénivelé', value: formatElevation(props.ytd.elevation) },
])
</script>

<template>
  <section class="totals">
    <p class="eyebrow">Cette année</p>
    <div class="row">
      <div v-for="it in items" :key="it.label" class="item">
        <span class="value tnum">{{ it.value }}</span>
        <span class="label">{{ it.label }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.totals {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 28px;
}
.item {
  display: flex;
  align-items: baseline;
  gap: 7px;
}
.value {
  font-size: 16px;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: var(--ink);
}
.label {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-3);
}
</style>
