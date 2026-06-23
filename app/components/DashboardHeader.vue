<script setup lang="ts">
import type { AthleteSummary } from '~~/shared/types'

const props = defineProps<{ athlete: AthleteSummary }>()

const fullName = computed(() =>
  `${props.athlete.firstname} ${props.athlete.lastname}`.trim(),
)
const initials = computed(() =>
  `${props.athlete.firstname?.[0] ?? ''}${props.athlete.lastname?.[0] ?? ''}`.toUpperCase(),
)
const location = computed(() =>
  [props.athlete.city, props.athlete.country].filter(Boolean).join(', '),
)
</script>

<template>
  <header class="header">
    <div class="who">
      <a :href="athlete.url" target="_blank" rel="noopener" class="avatar">
        <img v-if="athlete.profile" :src="athlete.profile" :alt="fullName" />
        <span v-else class="initials">{{ initials }}</span>
      </a>
      <div class="meta">
        <a :href="athlete.url" target="_blank" rel="noopener" class="name">
          {{ fullName }}
        </a>
        <p v-if="location" class="location">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
            <path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z" />
            <circle cx="12" cy="10" r="2.4" />
          </svg>
          {{ location }}
        </p>
      </div>
    </div>

    <a :href="athlete.url" target="_blank" rel="noopener" class="brand">
      Strava
    </a>
  </header>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.who {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}
.avatar {
  flex: none;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--orange-tint);
  display: grid;
  place-items: center;
  box-shadow: 0 0 0 3px #fff, 0 0 0 4px var(--line);
}
.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.initials {
  font-weight: 800;
  font-size: 18px;
  color: var(--orange);
}
.meta {
  min-width: 0;
}
.name {
  display: block;
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.name:hover {
  color: var(--orange);
}
.location {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 2px 0 0;
  font-size: 13px;
  font-weight: 500;
  color: var(--ink-3);
}
.brand {
  flex: none;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.01em;
  color: var(--orange);
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--orange-tint);
  transition: background 0.15s ease;
}
.brand:hover {
  background: #ffe3d4;
}

@media (max-width: 380px) {
  .brand {
    display: none;
  }
}
</style>
