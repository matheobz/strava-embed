import type {
  ActivitySummary,
  PeriodTotal,
  SportTotal,
  StravaPayload,
} from '~~/shared/types'
import { decodePolyline } from './polyline'

interface StravaConfig {
  stravaClientId: string
  stravaClientSecret: string
  stravaRefreshToken: string
}

// --- Cache mémoire (mono-utilisateur) : évite de taper l'API Strava à chaque
// chargement de la page Notion et reste sous la limite de quota. -------------
const CACHE_TTL = 10 * 60 * 1000 // 10 min
let cache: { data: StravaPayload; at: number } | null = null

// Le token Strava expire (~6h). On le garde en mémoire et on le rafraîchit.
let accessToken: { value: string; expiresAt: number } | null = null

const API = 'https://www.strava.com/api/v3'

// --- Types bruts (partiels) renvoyés par l'API Strava ----------------------
interface RawTotals {
  count: number
  distance: number
  moving_time: number
  elevation_gain: number
}
interface RawStats {
  recent_run_totals: RawTotals
  recent_ride_totals: RawTotals
  recent_swim_totals: RawTotals
  ytd_run_totals: RawTotals
  ytd_ride_totals: RawTotals
  ytd_swim_totals: RawTotals
}
interface RawAthlete {
  id: number
  firstname: string
  lastname: string
  city: string | null
  country: string | null
  profile: string | null
}
interface RawActivity {
  id: number
  name: string
  type: string
  sport_type: string
  distance: number
  moving_time: number
  elapsed_time: number
  total_elevation_gain: number
  average_speed: number
  max_speed: number
  average_heartrate?: number
  start_date_local: string
  map?: { summary_polyline?: string }
}

function hasCredentials(c: StravaConfig): boolean {
  return Boolean(c.stravaClientId && c.stravaClientSecret && c.stravaRefreshToken)
}

async function getAccessToken(config: StravaConfig): Promise<string> {
  const now = Date.now() / 1000
  if (accessToken && accessToken.expiresAt - 120 > now) {
    return accessToken.value
  }

  const res = await $fetch<{ access_token: string; expires_at: number }>(
    'https://www.strava.com/oauth/token',
    {
      method: 'POST',
      body: {
        client_id: config.stravaClientId,
        client_secret: config.stravaClientSecret,
        grant_type: 'refresh_token',
        refresh_token: config.stravaRefreshToken,
      },
    },
  )

  accessToken = { value: res.access_token, expiresAt: res.expires_at }
  return res.access_token
}

function sumTotals(...totals: RawTotals[]): PeriodTotal {
  return totals.reduce<PeriodTotal>(
    (acc, t) => ({
      count: acc.count + (t?.count ?? 0),
      distance: acc.distance + (t?.distance ?? 0),
      movingTime: acc.movingTime + (t?.moving_time ?? 0),
      elevation: acc.elevation + (t?.elevation_gain ?? 0),
    }),
    { count: 0, distance: 0, movingTime: 0, elevation: 0 },
  )
}

function toSport(type: string, t: RawTotals): SportTotal {
  return {
    type,
    count: t?.count ?? 0,
    distance: t?.distance ?? 0,
    movingTime: t?.moving_time ?? 0,
    elevation: t?.elevation_gain ?? 0,
  }
}

function toActivity(a: RawActivity): ActivitySummary {
  return {
    id: a.id,
    name: a.name,
    type: a.type,
    sportType: a.sport_type || a.type,
    distance: a.distance,
    movingTime: a.moving_time,
    elapsedTime: a.elapsed_time,
    elevation: a.total_elevation_gain,
    averageSpeed: a.average_speed,
    maxSpeed: a.max_speed,
    averageHeartrate: a.average_heartrate ?? null,
    startDate: a.start_date_local,
    coordinates: decodePolyline(a.map?.summary_polyline ?? ''),
    url: `https://www.strava.com/activities/${a.id}`,
  }
}

async function fetchLive(config: StravaConfig): Promise<StravaPayload> {
  const token = await getAccessToken(config)
  const headers = { Authorization: `Bearer ${token}` }

  const athlete = await $fetch<RawAthlete>(`${API}/athlete`, { headers })

  const [stats, activities] = await Promise.all([
    $fetch<RawStats>(`${API}/athletes/${athlete.id}/stats`, { headers }),
    $fetch<RawActivity[]>(`${API}/athlete/activities`, {
      headers,
      query: { per_page: 5 },
    }),
  ])

  const sports = [
    toSport('Run', stats.recent_run_totals),
    toSport('Ride', stats.recent_ride_totals),
    toSport('Swim', stats.recent_swim_totals),
  ].filter((s) => s.count > 0)

  const period = sumTotals(
    stats.recent_run_totals,
    stats.recent_ride_totals,
    stats.recent_swim_totals,
  )
  const ytd = sumTotals(
    stats.ytd_run_totals,
    stats.ytd_ride_totals,
    stats.ytd_swim_totals,
  )

  return {
    athlete: {
      firstname: athlete.firstname,
      lastname: athlete.lastname,
      city: athlete.city,
      country: athlete.country,
      profile: athlete.profile,
      url: `https://www.strava.com/athletes/${athlete.id}`,
    },
    period: { ...period, label: '4 dernières semaines' },
    sports,
    latest: activities.length ? toActivity(activities[0]) : null,
    ytd,
    updatedAt: new Date().toISOString(),
    live: true,
  }
}

/**
 * Données de démonstration — fond blanc, DA Strava, prêtes à l'emploi tant que
 * les identifiants API ne sont pas renseignés. Calées sur le profil du
 * screenshot (Mathéo Berrez, Nantes).
 */
function mockData(): StravaPayload {
  const sports: SportTotal[] = [
    { type: 'Run', count: 1, distance: 8200, movingTime: 2880, elevation: 64 },
    { type: 'Ride', count: 1, distance: 31500, movingTime: 4920, elevation: 210 },
    { type: 'Swim', count: 1, distance: 1500, movingTime: 1620, elevation: 0 },
  ]
  const period = sumPeriod(sports)

  return {
    athlete: {
      firstname: 'Mathéo',
      lastname: 'Berrez',
      city: 'Nantes',
      country: 'France',
      profile: null,
      url: 'https://www.strava.com/athletes/0',
    },
    period: { ...period, label: '4 dernières semaines' },
    sports,
    latest: {
      id: 0,
      name: "Sortie matinale au bord de l'Erdre",
      type: 'Run',
      sportType: 'Run',
      distance: 8200,
      movingTime: 2880,
      elapsedTime: 3010,
      elevation: 64,
      averageSpeed: 8200 / 2880, // ~2,85 m/s -> ~5:51 /km
      maxSpeed: 4.6,
      averageHeartrate: 148,
      startDate: '2026-06-22T08:12:00',
      coordinates: mockRoute(),
      url: 'https://www.strava.com/athletes/0',
    },
    ytd: { count: 87, distance: 642000, movingTime: 208800, elevation: 5400 },
    updatedAt: new Date().toISOString(),
    live: false,
  }
}

function sumPeriod(sports: SportTotal[]): PeriodTotal {
  return sports.reduce<PeriodTotal>(
    (acc, s) => ({
      count: acc.count + s.count,
      distance: acc.distance + s.distance,
      movingTime: acc.movingTime + s.movingTime,
      elevation: acc.elevation + s.elevation,
    }),
    { count: 0, distance: 0, movingTime: 0, elevation: 0 },
  )
}

// Boucle organique autour de l'Erdre (Nantes) pour la mini-carte de démo.
function mockRoute(): [number, number][] {
  const cx = 47.2349
  const cy = -1.5389
  const points: [number, number][] = []
  const n = 64
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2
    const r = 0.011 + 0.0045 * Math.sin(t * 3) + 0.0022 * Math.cos(t * 5)
    const lat = cx + r * Math.sin(t) * 0.72
    const lng = cy + r * Math.cos(t)
    points.push([Number(lat.toFixed(5)), Number(lng.toFixed(5))])
  }
  return points
}

/**
 * Point d'entrée : renvoie le payload du dashboard (cache 10 min).
 * Bascule automatiquement sur les données de démo si les identifiants sont
 * absents ou si l'API Strava échoue.
 */
export async function getStravaData(config: StravaConfig): Promise<StravaPayload> {
  const now = Date.now()
  if (cache && now - cache.at < CACHE_TTL) {
    return cache.data
  }

  let data: StravaPayload
  if (hasCredentials(config)) {
    try {
      data = await fetchLive(config)
    } catch (err) {
      console.error(
        '[strava] échec de la récupération live, bascule sur les données de démo:',
        err instanceof Error ? err.message : err,
      )
      data = mockData()
    }
  } else {
    data = mockData()
  }

  cache = { data, at: now }
  return data
}
