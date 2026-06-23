<script setup lang="ts">
defineProps<{ label: string; value: string; accent?: boolean }>()
</script>

<template>
  <div class="chip" :class="{ accent }">
    <span class="value tnum">{{ value }}</span>
    <span class="label">{{ label }}</span>
  </div>
</template>

<style scoped>
.chip {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.value {
  font-size: 17px;
  font-weight: 750;
  letter-spacing: -0.01em;
  color: var(--ink);
}
.chip.accent .value {
  color: var(--orange);
}
.label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--ink-3);
}
</style>
