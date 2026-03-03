/**
 * Strava API Integration
 * Docs: https://developers.strava.com/docs/reference/
 * OAuth: Authorization Code Flow
 */

const STRAVA_API_BASE = 'https://www.strava.com/api/v3'
const STRAVA_AUTH_URL = 'https://www.strava.com/oauth/authorize'
const STRAVA_TOKEN_URL = 'https://www.strava.com/oauth/token'

export function getStravaAuthUrl(customerId: string): string {
  const params = new URLSearchParams({
    client_id: process.env.STRAVA_CLIENT_ID ?? '',
    redirect_uri: process.env.STRAVA_REDIRECT_URI ?? '',
    response_type: 'code',
    approval_prompt: 'auto',
    scope: 'read,activity:read_all',
    state: customerId,
  })
  return `${STRAVA_AUTH_URL}?${params}`
}

export async function exchangeStravaCode(code: string): Promise<StravaTokenResponse> {
  const response = await fetch(STRAVA_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
    }),
  })

  if (!response.ok) {
    throw new Error(`Strava token exchange failed: ${response.statusText}`)
  }

  return response.json()
}

export async function refreshStravaToken(refreshToken: string): Promise<StravaTokenResponse> {
  const response = await fetch(STRAVA_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  })

  if (!response.ok) {
    throw new Error(`Strava token refresh failed: ${response.statusText}`)
  }

  return response.json()
}

export async function getStravaActivities(
  accessToken: string,
  options: { page?: number; perPage?: number; after?: number; before?: number } = {},
): Promise<StravaActivity[]> {
  const params = new URLSearchParams({
    page: String(options.page ?? 1),
    per_page: String(options.perPage ?? 100),
    ...(options.after && { after: String(options.after) }),
    ...(options.before && { before: String(options.before) }),
  })

  const response = await fetch(`${STRAVA_API_BASE}/athlete/activities?${params}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (!response.ok) {
    throw new Error(`Strava activities fetch failed: ${response.statusText}`)
  }

  return response.json()
}

export async function getStravaAthlete(accessToken: string): Promise<StravaAthlete> {
  const response = await fetch(`${STRAVA_API_BASE}/athlete`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (!response.ok) {
    throw new Error(`Strava athlete fetch failed: ${response.statusText}`)
  }

  return response.json()
}

/**
 * Fetch all cycling activities from the past year
 */
export async function fetchRecentCyclingActivities(accessToken: string): Promise<StravaActivity[]> {
  const oneYearAgo = Math.floor(Date.now() / 1000) - 365 * 24 * 60 * 60
  const allActivities: StravaActivity[] = []
  let page = 1

  while (true) {
    const activities = await getStravaActivities(accessToken, {
      page,
      perPage: 100,
      after: oneYearAgo,
    })

    if (activities.length === 0) break

    const cyclingActivities = activities.filter(a =>
      ['Ride', 'VirtualRide', 'GravelRide', 'MountainBikeRide', 'EBikeRide'].includes(a.type),
    )
    allActivities.push(...cyclingActivities)

    if (activities.length < 100) break
    page++
  }

  return allActivities
}

export function normalizeStravaActivity(activity: StravaActivity, fitnessAccountId: string) {
  return {
    fitnessAccountId,
    platformId: String(activity.id),
    name: activity.name,
    type: activity.type,
    date: new Date(activity.start_date),
    distanceMeters: activity.distance,
    movingTimeSeconds: activity.moving_time,
    elapsedTimeSeconds: activity.elapsed_time,
    elevationGainMeters: activity.total_elevation_gain,
    averageSpeedMps: activity.average_speed,
    maxSpeedMps: activity.max_speed,
    averageWatts: activity.average_watts ?? null,
    weightedAvgWatts: activity.weighted_average_watts ?? null,
    maxWatts: activity.max_watts ?? null,
    averageHeartRate: activity.average_heartrate ?? null,
    maxHeartRate: activity.max_heartrate ?? null,
    averageCadence: activity.average_cadence ?? null,
    sufferScore: activity.suffer_score ?? null,
    kudosCount: activity.kudos_count ?? null,
    rawData: JSON.stringify(activity),
  }
}

// Type definitions
export interface StravaTokenResponse {
  token_type: string
  expires_at: number
  expires_in: number
  refresh_token: string
  access_token: string
  athlete: StravaAthlete
}

export interface StravaAthlete {
  id: number
  username: string
  firstname: string
  lastname: string
  city: string
  state: string
  country: string
  profile: string
}

export interface StravaActivity {
  id: number
  name: string
  type: string
  start_date: string
  start_date_local: string
  distance: number
  moving_time: number
  elapsed_time: number
  total_elevation_gain: number
  average_speed: number
  max_speed: number
  average_watts?: number
  weighted_average_watts?: number
  max_watts?: number
  average_heartrate?: number
  max_heartrate?: number
  average_cadence?: number
  suffer_score?: number
  kudos_count?: number
  trainer: boolean
  commute: boolean
  manual: boolean
}
