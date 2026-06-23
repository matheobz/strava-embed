<script setup lang="ts">
import type { ActivitySummary } from '~~/shared/types'
import {
  formatDistance,
  formatDuration,
  formatElevation,
  formatPace,
  formatSpeed,
  formatSwimPace,
  formatDateTime,
  sportFamily,
  sportLabel,
} from '~/utils/format'

const props = defineProps<{ activity: ActivitySummary }>()

const family = computed(() => sportFamily(props.activity.sportType))

const paceMetric = computed(() => {
  const a = props.activity
  if (family.value === 'ride') {
    return { label: 'Vitesse moy.', value: formatSpeed(a.averageSpeed) }
  }
  if (family.value === 'swim') {
    return { label: 'Allure moy.', value: formatSwimPace(a.averageSpeed) }
  }
  return { label: 'Allure moy.', value: formatPace(a.averageSpeed) }
})

const chips = computed(() => {
  const a = props.activity
  const list = [
    { label: 'Distance', value: formatDistance(a.distance), accent: true },
    { label: 'Temps', value: formatDuration(a.movingTime) },
    paceMetric.value,
    { label: 'Dénivelé', value: formatElevation(a.elevation) },
  ]
  if (a.averageHeartrate) {
    list.push({ label: 'FC moy.', value: `${Math.round(a.averageHeartrate)} bpm` })
  }
  return list
})
</script>

<template>
  <section class="latest">
    <div class="top">
      <p class="eyebrow">Dernière activité</p>
      <span class="badge">
        <SportIcon :type="activity.sportType" :size="14" />
        {{ sportLabel(activity.sportType) }}
      </span>
    </div>

    <a :href="activity.url" target="_blank" rel="noopener" class="card">
      <div class="map-wrap">
        <RouteMap :coordinates="activity.coordinates" />
      </div>
      <div class="body">
        <h3 class="title">{{ activity.name }}</h3>
        <p class="date">{{ formatDateTime(activity.startDate) }}</p>
        <div class="chips">
          <MetricChip
            v-for="c in chips"
            :key="c.label"
            :label="c.label"
            :value="c.value"
            :accent="'accent' in c && c.accent"
          />
        </div>
      </div>
    </a>
  </section>
</template>

<style scoped>
.latest {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  color: var(--orange);
  background: var(--orange-tint);
  padding: 5px 10px;
  border-radius: 999px;
}
.card {
  display: block;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.card:hover {
  border-color: var(--line-strong);
  box-shadow: 0 8px 24px -16px rgba(27, 27, 31, 0.35);
}
.map-wrap {
  height: 168px;
  border-bottom: 1px solid var(--line);
}
.body {
  padding: 16px;
}
.title {
  margin: 0;
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--ink);
}
.date {
  margin: 3px 0 0;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--ink-3);
}
.chips {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(84px, 1fr));
  gap: 14px 12px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}
</style>
