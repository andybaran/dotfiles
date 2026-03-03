/**
 * Wahoo Fitness API Integration
 * Docs: https://developer.wahooligan.com/
 * OAuth: Authorization Code Flow (OAuth 2.0)
 */

const WAHOO_API_BASE = 'https://api.wahooligan.com'
const WAHOO_AUTH_URL = 'https://api.wahooligan.com/oauth/authorize'
const WAHOO_TOKEN_URL = 'https://api.wahooligan.com/oauth/token'

export function getWahooAuthUrl(customerId: string): string {
  const params = new URLSearchParams({
    client_id: process.env.WAHOO_CLIENT_ID ?? '',
    redirect_uri: process.env.WAHOO_REDIRECT_URI ?? '',
    response_type: 'code',
    scope: 'workouts_read user_read',
    state: customerId,
  })
  return `${WAHOO_AUTH_URL}?${params}`
}

export async function exchangeWahooCode(code: string): Promise<WahooTokenResponse> {
  const response = await fetch(WAHOO_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.WAHOO_CLIENT_ID,
      client_secret: process.env.WAHOO_CLIENT_SECRET,
      code,
      redirect_uri: process.env.WAHOO_REDIRECT_URI,
      grant_type: 'authorization_code',
    }),
  })

  if (!response.ok) {
    throw new Error(`Wahoo token exchange failed: ${response.statusText}`)
  }

  return response.json()
}

export async function refreshWahooToken(refreshToken: string): Promise<WahooTokenResponse> {
  const response = await fetch(WAHOO_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.WAHOO_CLIENT_ID,
      client_secret: process.env.WAHOO_CLIENT_SECRET,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  })

  if (!response.ok) {
    throw new Error(`Wahoo token refresh failed: ${response.statusText}`)
  }

  return response.json()
}

export async function getWahooWorkouts(
  accessToken: string,
  options: { page?: number; perPage?: number } = {},
): Promise<WahooWorkout[]> {
  const params = new URLSearchParams({
    page: String(options.page ?? 1),
    per_page: String(options.perPage ?? 25),
  })

  const response = await fetch(`${WAHOO_API_BASE}/v1/workouts?${params}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (!response.ok) {
    throw new Error(`Wahoo workouts fetch failed: ${response.statusText}`)
  }

  const data = await response.json()
  return data.workouts ?? []
}

export async function getWahooUser(accessToken: string): Promise<WahooUser> {
  const response = await fetch(`${WAHOO_API_BASE}/v1/user`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (!response.ok) {
    throw new Error(`Wahoo user fetch failed: ${response.statusText}`)
  }

  return response.json()
}

export async function fetchRecentWahooCyclingWorkouts(accessToken: string): Promise<WahooWorkout[]> {
  const allWorkouts: WahooWorkout[] = []
  let page = 1
  const oneYearAgo = new Date()
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)

  while (true) {
    const workouts = await getWahooWorkouts(accessToken, { page, perPage: 25 })

    if (workouts.length === 0) break

    const cyclingWorkouts = workouts.filter(w => {
      const date = new Date(w.created_at)
      return date >= oneYearAgo && ['cycling', 'indoor_cycling', 'mountain_biking'].includes(
        w.workout_token?.toLowerCase() ?? '',
      )
    })

    allWorkouts.push(...cyclingWorkouts)

    // Stop if we've gone back a year
    if (workouts.some(w => new Date(w.created_at) < oneYearAgo)) break
    if (workouts.length < 25) break
    page++
  }

  return allWorkouts
}

export function normalizeWahooWorkout(workout: WahooWorkout, fitnessAccountId: string) {
  const summary = workout.workout_summary

  return {
    fitnessAccountId,
    platformId: String(workout.id),
    name: workout.name ?? 'Wahoo Workout',
    type: mapWahooWorkoutType(workout.workout_token),
    date: new Date(workout.created_at),
    distanceMeters: summary?.distance_accum ?? null,
    movingTimeSeconds: summary?.duration_active_accum ?? null,
    elapsedTimeSeconds: summary?.duration_total_accum ?? null,
    elevationGainMeters: summary?.ascent_accum ?? null,
    averageSpeedMps: summary?.speed_avg ?? null,
    maxSpeedMps: summary?.speed_max ?? null,
    averageWatts: summary?.power_avg ?? null,
    maxWatts: summary?.power_max ?? null,
    averageHeartRate: summary?.heart_rate_avg ?? null,
    maxHeartRate: summary?.heart_rate_max ?? null,
    averageCadence: summary?.cadence_avg ?? null,
    rawData: JSON.stringify(workout),
  }
}

function mapWahooWorkoutType(token: string | undefined): string {
  const map: Record<string, string> = {
    cycling: 'Ride',
    indoor_cycling: 'VirtualRide',
    mountain_biking: 'MountainBikeRide',
  }
  return map[token?.toLowerCase() ?? ''] ?? 'Ride'
}

export interface WahooTokenResponse {
  access_token: string
  token_type: string
  expires_in: number
  refresh_token: string
  scope: string
}

export interface WahooUser {
  id: number
  email: string
  first: string
  last: string
  height: number
  weight: number
  birth: string
}

export interface WahooWorkout {
  id: number
  starts: string
  created_at: string
  updated_at: string
  name?: string
  workout_token?: string
  workout_summary?: {
    distance_accum?: number
    duration_active_accum?: number
    duration_total_accum?: number
    ascent_accum?: number
    speed_avg?: number
    speed_max?: number
    power_avg?: number
    power_max?: number
    heart_rate_avg?: number
    heart_rate_max?: number
    cadence_avg?: number
    calories_accum?: number
  }
}
