<script setup lang="ts">
import type { SportTotal } from '~~/shared/types'
import {
  formatDistance,
  formatDuration,
  sportLabel,
} from '~/utils/format'

const props = defineProps<{ sports: SportTotal[] }>()

const maxTime = computed(() =>
  Math.max(1, ...props.sports.map((s) => s.movingTime)),
)

function widthFor(time: number): string {
  // plancher à 8% pour garder une barre lisible même très courte
  return `${Math.max(8, Math.round((time / maxTime.value) * 100))}%`
}
</script>

<template>
  <section v-if="sports.length" class="breakdown">
    <p class="eyebrow">Répartition par sport</p>
    <ul class="list">
      <li v-for="s in sports" :key="s.type" class="row">
        <div class="head">
          <span class="sport">
            <span class="icon"><SportIcon :type="s.type" :size="16" /></span>
            {{ sportLabel(s.type) }}
          </span>
          <span class="metrics tnum">
            <strong>{{ formatDuration(s.movingTime) }}</strong>
            <span class="dot">·</span>
            {{ formatDistance(s.distance) }}
          </span>
        </div>
        <div class="track">
          <div class="bar" :style="{ width: widthFor(s.movingTime) }" />
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.breakdown {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 7px;
}
.sport {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 700;
  color: var(--ink);
}
.icon {
  display: inline-grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: var(--orange-tint);
  color: var(--orange);
}
.metrics {
  font-size: 13px;
  font-weight: 500;
  color: var(--ink-3);
  white-space: nowrap;
}
.metrics strong {
  font-weight: 700;
  color: var(--ink-2);
}
.dot {
  margin: 0 4px;
  color: var(--line-strong);
}
.track {
  height: 8px;
  border-radius: 999px;
  background: var(--surface-2);
  overflow: hidden;
}
.bar {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #ff7a3d, var(--orange));
  transition: width 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
}
</style>
