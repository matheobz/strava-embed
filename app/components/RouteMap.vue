<script setup lang="ts">
const props = defineProps<{
  coordinates: [number, number][]
  width?: number
  height?: number
}>()

const W = computed(() => props.width ?? 600)
const H = computed(() => props.height ?? 200)
const PAD = 16

const geometry = computed(() => {
  const coords = props.coordinates
  if (!coords || coords.length < 2) return null

  const lats = coords.map((c) => c[0])
  const lngs = coords.map((c) => c[1])
  const minLat = Math.min(...lats)
  const maxLat = Math.max(...lats)
  const minLng = Math.min(...lngs)
  const maxLng = Math.max(...lngs)
  const meanLat = (minLat + maxLat) / 2

  // Projection équirectangulaire : on corrige la longitude par cos(lat).
  const kx = Math.cos((meanLat * Math.PI) / 180)
  const projW = Math.max((maxLng - minLng) * kx, 1e-6)
  const projH = Math.max(maxLat - minLat, 1e-6)

  const scale = Math.min((W.value - PAD * 2) / projW, (H.value - PAD * 2) / projH)
  const offsetX = (W.value - projW * scale) / 2
  const offsetY = (H.value - projH * scale) / 2

  const project = ([lat, lng]: [number, number]): [number, number] => {
    const x = offsetX + (lng - minLng) * kx * scale
    // l'axe Y est inversé (latitude croît vers le haut)
    const y = offsetY + (maxLat - lat) * scale
    return [Number(x.toFixed(2)), Number(y.toFixed(2))]
  }

  const pts = coords.map(project)
  const d = pts
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`)
    .join(' ')

  return { d, start: pts[0], end: pts[pts.length - 1] }
})
</script>

<template>
  <div class="map">
    <svg
      v-if="geometry"
      :viewBox="`0 0 ${W} ${H}`"
      preserveAspectRatio="xMidYMid meet"
      class="canvas"
      role="img"
      aria-label="Tracé de l'activité"
    >
      <!-- ombre portée douce sous le tracé -->
      <path :d="geometry.d" class="route-shadow" />
      <path :d="geometry.d" class="route" />
      <circle :cx="geometry.start[0]" :cy="geometry.start[1]" r="5" class="start" />
      <circle :cx="geometry.end[0]" :cy="geometry.end[1]" r="5" class="end" />
    </svg>
    <div v-else class="empty">
      <SportIcon type="Run" :size="20" />
      <span>Pas de tracé GPS</span>
    </div>
  </div>
</template>

<style scoped>
.map {
  width: 100%;
  height: 100%;
  background:
    radial-gradient(120% 120% at 0% 0%, #fff6f1 0%, rgba(255, 246, 241, 0) 55%),
    var(--surface-2);
  background-color: var(--surface-2);
}
.canvas {
  display: block;
  width: 100%;
  height: 100%;
}
.route-shadow {
  fill: none;
  stroke: rgba(27, 27, 31, 0.12);
  stroke-width: 6;
  stroke-linecap: round;
  stroke-linejoin: round;
  transform: translateY(2px);
}
.route {
  fill: none;
  stroke: var(--orange);
  stroke-width: 4;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.start {
  fill: #fff;
  stroke: var(--orange);
  stroke-width: 3;
}
.end {
  fill: var(--orange);
  stroke: #fff;
  stroke-width: 2.5;
}
.empty {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 100%;
  color: var(--ink-3);
  font-size: 13px;
  font-weight: 600;
}
</style>
