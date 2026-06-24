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
        <span v-if="!data.live" class="demo-wrap">
          <span class="demo">Données de démonstration</span>
          <a href="/connect" target="_blank" rel="noopener" class="connect">
            Connecter mon compte →
          </a>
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
.demo-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.demo {
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-3);
  background: var(--surface-2);
  padding: 4px 9px;
  border-radius: 999px;
}
.connect {
  font-size: 12px;
  font-weight: 700;
  color: var(--orange);
}
.connect:hover {
  color: var(--orange-600);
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
