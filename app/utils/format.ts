// Formatage en français — calé sur la présentation Strava.

/** 8200 -> "8,2 km" ; 642000 -> "642 km" */
export function formatDistance(meters: number): string {
  const km = meters / 1000
  if (km >= 100) {
    return `${Math.round(km).toLocaleString('fr-FR')} km`
  }
  return `${km.toLocaleString('fr-FR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} km`
}

/** 2880 -> "0h48min" ; 4920 -> "1h22min" */
export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds))
  const h = Math.floor(total / 3600)
  const m = Math.round((total % 3600) / 60)
  return `${h}h${m.toString().padStart(2, '0')}min`
}

/** Heures décimales pour les gros cumuls : 208800 -> "58 h" */
export function formatHours(seconds: number): string {
  return `${Math.round(seconds / 3600).toLocaleString('fr-FR')} h`
}

/** 64 -> "64 m" */
export function formatElevation(meters: number): string {
  return `${Math.round(meters).toLocaleString('fr-FR')} m`
}

/** Allure de course depuis une vitesse en m/s : 2.85 -> "5:51 /km" */
export function formatPace(metersPerSecond: number): string {
  if (!metersPerSecond) return '—'
  const secPerKm = 1000 / metersPerSecond
  const m = Math.floor(secPerKm / 60)
  const s = Math.round(secPerKm % 60)
  return `${m}:${s.toString().padStart(2, '0')} /km`
}

/** Allure de natation depuis une vitesse en m/s : "1:48 /100m" */
export function formatSwimPace(metersPerSecond: number): string {
  if (!metersPerSecond) return '—'
  const secPer100 = 100 / metersPerSecond
  const m = Math.floor(secPer100 / 60)
  const s = Math.round(secPer100 % 60)
  return `${m}:${s.toString().padStart(2, '0')} /100m`
}

/** Vitesse en km/h depuis m/s : 8.75 -> "31,5 km/h" */
export function formatSpeed(metersPerSecond: number): string {
  const kmh = metersPerSecond * 3.6
  return `${kmh.toLocaleString('fr-FR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} km/h`
}

/** ISO -> "22 juin 2026" */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/** ISO -> "dimanche 22 juin, 08:12" (capitale initiale) */
export function formatDateTime(iso: string): string {
  const s = new Date(iso).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  const time = new Date(iso).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  })
  const label = `${s}, ${time}`
  return label.charAt(0).toUpperCase() + label.slice(1)
}

const SPORT_LABELS: Record<string, string> = {
  Run: 'Course à pied',
  TrailRun: 'Trail',
  VirtualRun: 'Course virtuelle',
  Ride: 'Vélo',
  VirtualRide: 'Vélo virtuel',
  GravelRide: 'Gravel',
  MountainBikeRide: 'VTT',
  Swim: 'Natation',
  Hike: 'Randonnée',
  Walk: 'Marche',
  Workout: 'Renforcement',
  WeightTraining: 'Musculation',
  Rowing: 'Aviron',
  Kayaking: 'Kayak',
  AlpineSki: 'Ski',
  NordicSki: 'Ski de fond',
}

export function sportLabel(type: string): string {
  return SPORT_LABELS[type] ?? type
}

/** Famille de sport pour choisir la métrique d'allure pertinente. */
export function sportFamily(type: string): 'ride' | 'swim' | 'foot' {
  if (/Ride|Bike|Cycl|Gravel/i.test(type)) return 'ride'
  if (/Swim/i.test(type)) return 'swim'
  return 'foot'
}
