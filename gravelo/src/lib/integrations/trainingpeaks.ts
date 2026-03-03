/**
 * TrainingPeaks API Integration
 * Docs: https://developer.trainingpeaks.com/
 * OAuth: Authorization Code Flow (OAuth 2.0)
 *
 * TrainingPeaks provides rich training load data including:
 * - TSS (Training Stress Score)
 * - ATL (Acute Training Load / Fitness)
 * - CTL (Chronic Training Load / Form)
 * - TSB (Training Stress Balance)
 * - Power-based metrics (NP, IF, VI)
 */

const TP_API_BASE = 'https://api.trainingpeaks.com'
const TP_AUTH_URL = 'https://api.trainingpeaks.com/oauth/authorize'
const TP_TOKEN_URL = 'https://api.trainingpeaks.com/oauth/token'

export function getTrainingPeaksAuthUrl(customerId: string): string {
  const params = new URLSearchParams({
    client_id: process.env.TRAININGPEAKS_CLIENT_ID ?? '',
    redirect_uri: process.env.TRAININGPEAKS_REDIRECT_URI ?? '',
    response_type: 'code',
    scope: 'workouts:read athlete:read',
    state: customerId,
  })
  return `${TP_AUTH_URL}?${params}`
}

export async function exchangeTrainingPeaksCode(code: string): Promise<TPTokenResponse> {
  const credentials = Buffer.from(
    `${process.env.TRAININGPEAKS_CLIENT_ID}:${process.env.TRAININGPEAKS_CLIENT_SECRET}`,
  ).toString('base64')

  const response = await fetch(TP_TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${credentials}`,
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: process.env.TRAININGPEAKS_REDIRECT_URI ?? '',
    }),
  })

  if (!response.ok) {
    throw new Error(`TrainingPeaks token exchange failed: ${response.statusText}`)
  }

  return response.json()
}

export async function refreshTrainingPeaksToken(refreshToken: string): Promise<TPTokenResponse> {
  const credentials = Buffer.from(
    `${process.env.TRAININGPEAKS_CLIENT_ID}:${process.env.TRAININGPEAKS_CLIENT_SECRET}`,
  ).toString('base64')

  const response = await fetch(TP_TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${credentials}`,
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  })

  if (!response.ok) {
    throw new Error(`TrainingPeaks token refresh failed: ${response.statusText}`)
  }

  return response.json()
}

export async function getTPAthlete(accessToken: string): Promise<TPAthlete> {
  const response = await fetch(`${TP_API_BASE}/v1/athlete/profile`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (!response.ok) {
    throw new Error(`TrainingPeaks athlete fetch failed: ${response.statusText}`)
  }

  return response.json()
}

export async function getTPWorkouts(
  accessToken: string,
  athleteId: number,
  startDate: string,
  endDate: string,
): Promise<TPWorkout[]> {
  const params = new URLSearchParams({ startDate, endDate })

  const response = await fetch(
    `${TP_API_BASE}/v1/athlete/${athleteId}/workouts/structure?${params}`,
    { headers: { Authorization: `Bearer ${accessToken}` } },
  )

  if (!response.ok) {
    throw new Error(`TrainingPeaks workouts fetch failed: ${response.statusText}`)
  }

  return response.json()
}

export async function fetchRecentTPCyclingWorkouts(
  accessToken: string,
  athleteId: number,
): Promise<TPWorkout[]> {
  const endDate = new Date().toISOString().split('T')[0]
  const startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0]

  const workouts = await getTPWorkouts(accessToken, athleteId, startDate, endDate)

  return workouts.filter(w =>
    ['Bike', 'VirtualBike', 'MTB'].includes(w.workoutTypeValueId ?? ''),
  )
}

export function normalizeTPWorkout(workout: TPWorkout, fitnessAccountId: string) {
  return {
    fitnessAccountId,
    platformId: String(workout.id),
    name: workout.title ?? 'TrainingPeaks Workout',
    type: mapTPWorkoutType(workout.workoutTypeValueId),
    date: new Date(workout.workoutDay ?? workout.lastModifiedDate),
    distanceMeters: workout.distanceInMeters ?? null,
    movingTimeSeconds: workout.totalTime ? workout.totalTime * 60 : null,
    elevationGainMeters: null,
    averageSpeedMps: null,
    averageWatts: workout.energy ? (workout.energy / (workout.totalTime ?? 1)) * (1 / 60) : null,
    averageHeartRate: workout.averageHeartRate ?? null,
    rawData: JSON.stringify(workout),
  }
}

function mapTPWorkoutType(typeId: string | undefined): string {
  const map: Record<string, string> = {
    Bike: 'Ride',
    VirtualBike: 'VirtualRide',
    MTB: 'MountainBikeRide',
  }
  return map[typeId ?? ''] ?? 'Ride'
}

/**
 * Parse TrainingPeaks training load metrics for ML features
 * These are highly predictive of fitness level and riding style
 */
export function extractTPTrainingMetrics(workouts: TPWorkout[]) {
  const tssValues = workouts.map(w => w.tssActual ?? 0).filter(t => t > 0)
  const avgTSS = tssValues.length > 0
    ? tssValues.reduce((a, b) => a + b, 0) / tssValues.length
    : 0

  const weeklyTSS = avgTSS * 7 // rough estimate

  return {
    avgTSS,
    weeklyTSS,
    trainingLoad: weeklyTSS > 500 ? 'high' : weeklyTSS > 250 ? 'moderate' : 'low',
    estimatedCTL: weeklyTSS / 7, // simplified CTL approximation
  }
}

export interface TPTokenResponse {
  access_token: string
  token_type: string
  expires_in: number
  refresh_token: string
  scope: string
}

export interface TPAthlete {
  athleteId: number
  email: string
  firstName: string
  lastName: string
  birthDate?: string
  gender?: string
  weight?: number
  height?: number
  ftp?: number
  runningThresholdPace?: number
  swimThresholdPace?: number
}

export interface TPWorkout {
  id: number
  athleteId: number
  workoutDay?: string
  lastModifiedDate: string
  title?: string
  workoutTypeValueId?: string
  totalTime?: number
  distanceInMeters?: number
  tssActual?: number
  tssPlanned?: number
  if?: number
  vi?: number
  normalizedPower?: number
  averageHeartRate?: number
  energy?: number
  completed?: boolean
  description?: string
}
