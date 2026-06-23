<script setup lang="ts">
import { sportFamily } from '~/utils/format'

const props = defineProps<{ type: string; size?: number }>()
const family = computed(() => sportFamily(props.type))
const s = computed(() => props.size ?? 18)
</script>

<template>
  <svg
    :width="s"
    :height="s"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.9"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <!-- Vélo -->
    <template v-if="family === 'ride'">
      <circle cx="5.5" cy="17.5" r="3.5" />
      <circle cx="18.5" cy="17.5" r="3.5" />
      <path d="M5.5 17.5 9 9h5l2.5 8.5" />
      <path d="M9 9 8 6H6" />
      <path d="M14 9l1.5-3h2" />
    </template>

    <!-- Natation -->
    <template v-else-if="family === 'swim'">
      <path d="M2 18c1.6 0 1.6 1.2 3.2 1.2S6.8 18 8.4 18s1.6 1.2 3.2 1.2S13.2 18 14.8 18s1.6 1.2 3.2 1.2S19.6 18 22 18" />
      <path d="M2 13.5c1.6 0 1.6 1.2 3.2 1.2S6.8 13.5 8.4 13.5s1.6 1.2 3.2 1.2 1.6-1.2 3.2-1.2 1.6 1.2 3.2 1.2S19.6 13.5 22 13.5" />
      <circle cx="16.5" cy="6" r="1.8" />
      <path d="M7 11.5 11 8l3.5 1.5" />
    </template>

    <!-- Course à pied (défaut) -->
    <template v-else>
      <circle cx="14.5" cy="4.5" r="1.9" />
      <path d="M13 8.5 9.5 11l2.5 2.5L10 21" />
      <path d="M12 13.5 16 16l1.5 4" />
      <path d="M9.5 11 6 10" />
      <path d="M16 11.5l3-1" />
    </template>
  </svg>
</template>
