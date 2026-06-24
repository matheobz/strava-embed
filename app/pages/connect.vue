<script setup lang="ts">
interface Status {
  hasClientId: boolean
  hasClientSecret: boolean
  hasRefreshToken: boolean
}

const route = useRoute()
const { data: status } = await useFetch<Status>('/api/strava/status')

// Domaine courant : à recopier dans « Authorization Callback Domain » côté Strava.
const host = useRequestURL().host

const ready = computed(() =>
  Boolean(status.value?.hasClientId && status.value?.hasClientSecret),
)
const connected = computed(() => Boolean(status.value?.hasRefreshToken))

const errorMessage = computed(() => {
  const code = typeof route.query.error === 'string' ? route.query.error : ''
  switch (code) {
    case '':
      return ''
    case 'missing_client_id':
      return "Le Client ID / Secret Strava ne sont pas encore configurés sur le serveur. Termine l'étape 1, puis recharge cette page."
    case 'missing_code':
      return "Strava n'a pas renvoyé de code d'autorisation. Réessaie."
    case 'access_denied':
      return "Tu as refusé l'autorisation. Clique de nouveau pour connecter ton compte."
    case 'token_exchange_failed':
      return "L'échange du code a échoué. Vérifie le Client Secret sur Vercel, puis réessaie."
    default:
      return `Erreur Strava : ${code}`
  }
})

useHead({ title: 'Connecter Strava' })
</script>

<template>
  <main class="setup">
    <div class="card">
      <span class="brand">Strava</span>
      <h1>Connecter ton compte</h1>
      <p class="lead">
        En un clic : autorise l'accès, copie ton token, et le dashboard affiche
        tes vraies données (profil, stats, dernière activité).
      </p>

      <p v-if="errorMessage" class="alert">{{ errorMessage }}</p>

      <div v-if="connected" class="done">
        <strong>✓ Ton compte est déjà connecté.</strong>
        <a href="/">Voir le dashboard →</a>
        <p class="muted">Tu peux reconnecter un autre compte via l'étape 2 ci-dessous.</p>
      </div>

      <ol class="steps">
        <li :class="{ ok: ready }">
          <div class="head">
            <h3>1. Renseigne ton app Strava</h3>
            <span v-if="ready" class="badge">fait ✓</span>
          </div>
          <p>
            Crée une application sur
            <a href="https://www.strava.com/settings/api" target="_blank" rel="noopener">
              strava.com/settings/api</a
            >, puis ajoute sur Vercel (<em>Settings → Environment Variables</em>) :
          </p>
          <pre>NUXT_STRAVA_CLIENT_ID
NUXT_STRAVA_CLIENT_SECRET</pre>
          <p class="muted">
            Dans Strava, mets comme <em>Authorization Callback Domain</em> :
            <code>{{ host }}</code>
          </p>
        </li>

        <li>
          <div class="head"><h3>2. Autorise l'accès</h3></div>
          <a v-if="ready" href="/api/strava/auth" class="btn">Se connecter avec Strava</a>
          <p v-else class="muted">
            Termine l'étape 1, puis recharge cette page pour activer le bouton.
          </p>
        </li>

        <li>
          <div class="head"><h3>3. Colle ton refresh token</h3></div>
          <p>
            Après autorisation, copie le <code>NUXT_STRAVA_REFRESH_TOKEN</code>
            affiché, ajoute-le sur Vercel, puis <strong>redéploie</strong>.
          </p>
        </li>
      </ol>
    </div>
  </main>
</template>

<style scoped>
.setup {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: var(--surface-2);
}
.card {
  width: 100%;
  max-width: 560px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.06);
}
.brand {
  display: inline-block;
  font-size: 14px;
  font-weight: 800;
  color: var(--orange);
  background: var(--orange-tint);
  padding: 5px 12px;
  border-radius: 999px;
}
h1 {
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.02em;
  margin: 16px 0 4px;
}
.lead {
  color: var(--ink-2);
  margin: 0 0 20px;
  font-size: 15px;
  line-height: 1.5;
}
.alert {
  margin: 0 0 20px;
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--orange-tint);
  color: var(--orange-600);
  font-size: 14px;
  font-weight: 600;
}
.done {
  margin: 0 0 20px;
  padding: 14px 16px;
  border-radius: 12px;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  font-size: 14px;
  color: #15803d;
}
.done a {
  color: var(--orange);
  font-weight: 700;
  margin-left: 6px;
}
.done .muted {
  margin: 6px 0 0;
}
.steps {
  margin: 0;
  padding: 0;
  list-style: none;
  counter-reset: step;
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.steps li {
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 16px 18px;
}
.steps li.ok {
  border-color: #bbf7d0;
  background: #f7fefb;
}
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.steps h3 {
  font-size: 15px;
  font-weight: 800;
  margin: 0 0 8px;
}
.head h3 {
  margin: 0;
}
.badge {
  font-size: 12px;
  font-weight: 700;
  color: #15803d;
  background: #dcfce7;
  padding: 3px 10px;
  border-radius: 999px;
}
.steps p {
  margin: 8px 0 0;
  color: var(--ink-2);
  font-size: 14px;
  line-height: 1.5;
}
.muted {
  color: var(--ink-3);
}
pre {
  margin: 10px 0 0;
  padding: 12px 14px;
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: 10px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  white-space: pre-wrap;
}
code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: 6px;
  padding: 1px 6px;
}
.btn {
  display: inline-block;
  margin-top: 10px;
  background: var(--orange);
  color: #fff;
  font-weight: 700;
  font-size: 15px;
  padding: 11px 20px;
  border-radius: 10px;
  transition: background 0.15s ease;
}
.btn:hover {
  background: var(--orange-600);
}

@media (max-width: 480px) {
  .card {
    padding: 24px 20px;
  }
}
</style>
