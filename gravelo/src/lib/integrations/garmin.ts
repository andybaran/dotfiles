/**
 * Garmin Connect API Integration
 * Docs: https://developer.garmin.com/gc-developer-program/overview/
 * OAuth: OAuth 1.0a (note: Garmin uses OAuth 1.0a, not 2.0)
 *
 * To access the Garmin Health & Wellness API you must apply for the
 * Garmin Developer Program. The API provides activity summaries, wellness data,
 * and training readiness information.
 */

const GARMIN_API_BASE = 'https://apis.garmin.com'
const GARMIN_AUTH_URL = 'https://connect.garmin.com/oauthConfirm'
const GARMIN_REQUEST_TOKEN_URL = 'https://connectapi.garmin.com/oauth-service/oauth/request_token'
const GARMIN_ACCESS_TOKEN_URL = 'https://connectapi.garmin.com/oauth-service/oauth/access_token'

export function getGarminAuthUrl(): string {
  // OAuth 1.0a requires first getting a request token, then redirecting
  // This is simplified — production implementation requires crypto signing
  return `${GARMIN_AUTH_URL}?oauth_callback=${encodeURIComponent(process.env.GARMIN_REDIRECT_URI ?? '')}`
}

export async function getGarminActivities(
  accessToken: string,
  accessTokenSecret: string,
  options: { uploadStartTimeInSeconds?: number; uploadEndTimeInSeconds?: number } = {},
): Promise<GarminActivity[]> {
  const params = new URLSearchParams({
    uploadStartTimeInSeconds: String(options.uploadStartTimeInSeconds ?? Math.floor(Date.now() / 1000) - 365 * 24 * 60 * 60),
    uploadEndTimeInSeconds: String(options.uploadEndTimeInSeconds ?? Math.floor(Date.now() / 1000)),
  })

  // OAuth 1.0a signature would be computed here in production
  const response = await fetch(`${GARMIN_API_BASE}/wellness-api/rest/activityDetails?${params}`, {
    headers: {
      Authorization: `OAuth oauth_token="${accessToken}"`,
    },
  })

  if (!response.ok) {
    throw new Error(`Garmin activities fetch failed: ${response.statusText}`)
  }

  const data = await response.json()
  return data.activityDetails ?? []
}

export function normalizeGarminActivity(activity: GarminActivity, fitnessAccountId: string) {
  const isCycling = ['CYCLING', 'MOUNTAIN_BIKING', 'INDOOR_CYCLING'].includes(
    activity.activityType ?? '',
  )

  if (!isCycling) return null

  return {
    fitnessAccountId,
    platformId: String(activity.summaryId),
    name: activity.activityName ?? 'Garmin Ride',
    type: mapGarminActivityType(activity.activityType),
    date: new Date(activity.startTimeLocal ?? activity.startTimeInSeconds * 1000),
    distanceMeters: activity.distanceInMeters ?? null,
    movingTimeSeconds: activity.movingDurationInSeconds ?? activity.durationInSeconds ?? null,
    elapsedTimeSeconds: activity.durationInSeconds ?? null,
    elevationGainMeters: activity.totalElevationGainInMeters ?? null,
    averageSpeedMps: activity.averageSpeedInMetersPerSecond ?? null,
    maxSpeedMps: activity.maxSpeedInMetersPerSecond ?? null,
    averageWatts: activity.averagePowerInWatts ?? null,
    weightedAvgWatts: activity.normalizedPowerInWatts ?? null,
    maxWatts: activity.maxPowerInWatts ?? null,
    averageHeartRate: activity.averageHeartRateInBeatsPerMinute ?? null,
    maxHeartRate: activity.maxHeartRateInBeatsPerMinute ?? null,
    averageCadence: activity.averageBikeCadenceInRoundsPerMinute ?? null,
    rawData: JSON.stringify(activity),
  }
}

function mapGarminActivityType(type: string | undefined): string {
  const map: Record<string, string> = {
    CYCLING: 'Ride',
    MOUNTAIN_BIKING: 'MountainBikeRide',
    INDOOR_CYCLING: 'VirtualRide',
  }
  return map[type ?? ''] ?? 'Ride'
}

export interface GarminActivity {
  summaryId: string
  activityType?: string
  activityName?: string
  startTimeInSeconds: number
  startTimeLocal?: string
  durationInSeconds?: number
  movingDurationInSeconds?: number
  distanceInMeters?: number
  averageSpeedInMetersPerSecond?: number
  maxSpeedInMetersPerSecond?: number
  totalElevationGainInMeters?: number
  averagePowerInWatts?: number
  normalizedPowerInWatts?: number
  maxPowerInWatts?: number
  averageHeartRateInBeatsPerMinute?: number
  maxHeartRateInBeatsPerMinute?: number
  averageBikeCadenceInRoundsPerMinute?: number
  trainingEffect?: number
  aerobicTrainingEffect?: number
}
