<script setup lang="ts">
import type { PeriodTotal } from '~~/shared/types'
import {
  formatDistance,
  formatDuration,
  formatElevation,
} from '~/utils/format'

const props = defineProps<{ period: PeriodTotal & { label: string } }>()

const stats = computed(() => [
  { label: 'Activités', value: props.period.count.toLocaleString('fr-FR'), accent: true },
  { label: 'Distance', value: formatDistance(props.period.distance) },
  { label: 'Temps', value: formatDuration(props.period.movingTime) },
  { label: 'Dénivelé', value: formatElevation(props.period.elevation) },
])
</script>

<template>
  <section class="summary">
    <p class="eyebrow">{{ period.label }}</p>
    <div class="grid">
      <div v-for="s in stats" :key="s.label" class="cell">
        <span class="value tnum" :class="{ accent: s.accent }">{{ s.value }}</span>
        <span class="label">{{ s.label }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.summary {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}
.cell {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 16px 14px;
  background: var(--surface-2);
  border-radius: var(--radius-sm);
}
.value {
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1;
  color: var(--ink);
}
.value.accent {
  color: var(--orange);
}
.label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--ink-3);
}

@media (max-width: 460px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .value {
    font-size: 23px;
  }
}
</style>
