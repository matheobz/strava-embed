// Indique à la page /connect ce qui est déjà configuré, sans jamais exposer
// les valeurs des secrets (uniquement leur présence).
export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)
  return {
    hasClientId: Boolean(config.stravaClientId),
    hasClientSecret: Boolean(config.stravaClientSecret),
    hasRefreshToken: Boolean(config.stravaRefreshToken),
  }
})
