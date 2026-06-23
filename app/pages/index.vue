<script setup lang="ts">
import type { StravaPayload } from '~~/shared/types'

const { data, pending, error } = await useFetch<StravaPayload>('/api/strava')
</script>

<template>
  <main class="embed">
    <div v-if="data" class="dashboard">
      <DashboardHeader :athlete="data.athlete" />

      <hr class="rule" />

      <WeeklySummary :period="data.period" />

      <SportBreakdown v-if="data.sports.length" :sports="data.sports" />

      <LatestActivity v-if="data.latest" :activity="data.latest" />

      <hr class="rule" />

      <PeriodTotals :ytd="data.ytd" />

      <footer class="foot">
        <a :href="data.athlete.url" target="_blank" rel="noopener" class="powered">
          Propulsé par <span class="brand">Strava</span>
        </a>
        <span v-if="!data.live" class="demo" title="Renseigne tes identifiants Strava dans .env pour afficher tes vraies données">
          Données de démonstration
        </span>
      </footer>
    </div>

    <div v-else-if="pending" class="state">Chargement…</div>

    <div v-else class="state error">
      Impossible de charger les données Strava.
      <span v-if="error">({{ error.message }})</span>
    </div>
  </main>
</template>

<style scoped>
.embed {
  max-width: 560px;
  margin: 0 auto;
  padding: 22px;
}
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 22px;
}
.rule {
  height: 1px;
  border: 0;
  margin: 0;
  background: var(--line);
}
.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.powered {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-3);
}
.powered .brand {
  font-weight: 800;
  color: var(--orange);
}
.demo {
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-3);
  background: var(--surface-2);
  padding: 4px 9px;
  border-radius: 999px;
}
.state {
  padding: 40px 0;
  text-align: center;
  color: var(--ink-3);
  font-weight: 600;
}
.state.error {
  color: var(--orange-600);
}

@media (max-width: 480px) {
  .embed {
    padding: 18px 16px;
  }
  .dashboard {
    gap: 20px;
  }
}
</style>
