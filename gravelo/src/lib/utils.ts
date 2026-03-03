import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDistance(km: number): string {
  if (km >= 1000) return `${(km / 1000).toFixed(1)}k km`
  return `${Math.round(km)} km`
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date))
}

export function metersToKm(meters: number): number {
  return meters / 1000
}

export function mpsToKph(mps: number): number {
  return mps * 3.6
}

export function secondsToMinutes(seconds: number): number {
  return seconds / 60
}

export function estimateFTP(activities: Array<{ weightedAvgWatts?: number | null; movingTimeSeconds?: number | null }>): number | null {
  // Find best 20-minute power output as proxy for FTP estimation
  // Real FTP = 95% of best 20-minute power
  const powerActivities = activities
    .filter(a => a.weightedAvgWatts && a.weightedAvgWatts > 0 && a.movingTimeSeconds && a.movingTimeSeconds >= 1200)
    .map(a => a.weightedAvgWatts as number)
    .sort((a, b) => b - a)

  if (powerActivities.length === 0) return null
  return Math.round(powerActivities[0] * 0.95)
}

export function classifyFitnessLevel(
  avgPowerWatts?: number,
  weeklyHours?: number,
  totalActivities?: number,
): string {
  if (!avgPowerWatts && !weeklyHours) {
    if (!totalActivities || totalActivities < 10) return 'beginner'
    if (totalActivities < 50) return 'recreational'
    return 'enthusiast'
  }

  if (avgPowerWatts) {
    if (avgPowerWatts > 280) return 'elite'
    if (avgPowerWatts > 220) return 'competitive'
    if (avgPowerWatts > 160) return 'enthusiast'
    if (avgPowerWatts > 120) return 'recreational'
    return 'beginner'
  }

  if (weeklyHours) {
    if (weeklyHours >= 15) return 'competitive'
    if (weeklyHours >= 10) return 'enthusiast'
    if (weeklyHours >= 5) return 'recreational'
    return 'beginner'
  }

  return 'recreational'
}
