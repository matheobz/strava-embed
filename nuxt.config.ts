// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: false },

  // Rendu serveur : premier paint immédiat, idéal pour un embed.
  ssr: true,

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      title: 'Dashboard Strava',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'color-scheme', content: 'light' },
        { name: 'robots', content: 'noindex' },
        { name: 'description', content: 'Mini dashboard Strava — embed pour Notion.' },
      ],
    },
  },

  // Variables d'environnement -> NUXT_STRAVA_CLIENT_ID, etc.
  runtimeConfig: {
    stravaClientId: '',
    stravaClientSecret: '',
    stravaRefreshToken: '',
  },

  nitro: {
    routeRules: {
      // Autorise l'intégration en iframe depuis Notion (intégration invisible).
      '/**': {
        headers: {
          'Content-Security-Policy':
            "frame-ancestors 'self' https://*.notion.so https://*.notion.site https://*.notion.com https://*.super.so",
        },
      },
      // L'API peut être mise en cache côté edge quelques minutes.
      '/api/strava': {
        headers: { 'Cache-Control': 'public, max-age=120, s-maxage=300' },
      },
    },
  },
})
