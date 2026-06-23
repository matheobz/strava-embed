import { getStravaData } from '../utils/strava'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  return getStravaData({
    stravaClientId: config.stravaClientId,
    stravaClientSecret: config.stravaClientSecret,
    stravaRefreshToken: config.stravaRefreshToken,
  })
})
