// Types partagés entre le serveur (server/) et l'app (app/).

export interface AthleteSummary {
  firstname: string
  lastname: string
  city: string | null
  country: string | null
  profile: string | null
  url: string
}

export interface SportTotal {
  /** Type Strava : 'Run' | 'Ride' | 'Swim' ... */
  type: string
  count: number
  /** mètres */
  distance: number
  /** secondes */
  movingTime: number
  /** mètres */
  elevation: number
}

export interface PeriodTotal {
  count: number
  distance: number
  movingTime: number
  elevation: number
}

export interface ActivitySummary {
  id: number
  name: string
  type: string
  sportType: string
  /** mètres */
  distance: number
  /** secondes */
  movingTime: number
  /** secondes */
  elapsedTime: number
  /** mètres */
  elevation: number
  /** m/s */
  averageSpeed: number
  /** m/s */
  maxSpeed: number
  averageHeartrate: number | null
  /** ISO local */
  startDate: string
  /** [lat, lng][] décodé depuis le summary_polyline */
  coordinates: [number, number][]
  url: string
}

export interface StravaPayload {
  athlete: AthleteSummary
  /** Résumé des 4 dernières semaines (recent totals Strava). */
  period: PeriodTotal & { label: string }
  /** Répartition par sport sur la période. */
  sports: SportTotal[]
  /** Dernière activité enregistrée. */
  latest: ActivitySummary | null
  /** Cumul depuis le 1er janvier. */
  ytd: PeriodTotal
  /** ISO — date de rafraîchissement des données. */
  updatedAt: string
  /** true = vraies données Strava, false = données de démonstration. */
  live: boolean
}
