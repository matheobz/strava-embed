// Étape 1 du flux « connexion en un clic » : redirige l'utilisateur vers la
// page d'autorisation Strava. Le redirect_uri est calculé depuis la requête
// pour coller au domaine où tourne l'app (localhost en dev, *.vercel.app en
// prod) — il doit correspondre à l'« Authorization Callback Domain » Strava.
export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)

  if (!config.stravaClientId) {
    return sendRedirect(event, '/connect?error=missing_client_id')
  }

  const origin = getRequestURL(event, { xForwardedHost: true }).origin

  const authorize = new URL('https://www.strava.com/oauth/authorize')
  authorize.searchParams.set('client_id', config.stravaClientId)
  authorize.searchParams.set('response_type', 'code')
  authorize.searchParams.set('redirect_uri', `${origin}/api/strava/callback`)
  authorize.searchParams.set('approval_prompt', 'auto')
  authorize.searchParams.set('scope', 'activity:read_all,profile:read_all')

  return sendRedirect(event, authorize.toString())
})
