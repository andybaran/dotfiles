import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { metersToKm, mpsToKph, secondsToMinutes, estimateFTP, classifyFitnessLevel } from '@/lib/utils'
import type { ActivitySummary, ActivityPreview } from '@/types'

interface Params {
  params: { id: string }
}

export async function GET(_: Request, { params }: Params) {
  const interview = await prisma.interview.findUnique({
    where: { id: params.id },
    select: { customerId: true, id: true },
  })

  if (!interview) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  // Fetch all activities for this customer across all platforms
  const activities = await prisma.activity.findMany({
    where: {
      fitnessAccount: { customerId: interview.customerId },
    },
    orderBy: { date: 'desc' },
    take: 500,
  })

  if (activities.length === 0) {
    return NextResponse.json(null)
  }

  // Compute summary statistics
  const totalDistanceKm = activities.reduce((sum, a) => sum + metersToKm(a.distanceMeters ?? 0), 0)
  const totalElevationGainM = activities.reduce((sum, a) => sum + (a.elevationGainMeters ?? 0), 0)
  const avgDistanceKm = totalDistanceKm / activities.length
  const avgElevationGainM = totalElevationGainM / activities.length

  const activitiesWithSpeed = activities.filter(a => a.averageSpeedMps)
  const avgSpeedKph = activitiesWithSpeed.length > 0
    ? activitiesWithSpeed.reduce((sum, a) => sum + mpsToKph(a.averageSpeedMps ?? 0), 0) / activitiesWithSpeed.length
    : 0

  const activitiesWithPower = activities.filter(a => a.averageWatts && a.averageWatts > 0)
  const avgPowerWatts = activitiesWithPower.length > 0
    ? activitiesWithPower.reduce((sum, a) => sum + (a.averageWatts ?? 0), 0) / activitiesWithPower.length
    : undefined

  const estimatedFTP = estimateFTP(activities) ?? undefined

  // Weekly hours estimate
  const totalMovingTimeSeconds = activities.reduce((sum, a) => sum + (a.movingTimeSeconds ?? 0), 0)
  const weeks = Math.max(1, activities.length / 3) // rough estimate
  const weeklyHours = totalMovingTimeSeconds / 3600 / weeks

  // Classify fitness level
  const fitnessLevel = classifyFitnessLevel(
    avgPowerWatts,
    weeklyHours,
    activities.length,
  )

  // Terrain analysis based on elevation
  const avgElevPer100km = (totalElevationGainM / totalDistanceKm) * 100
  let primaryTerrain: string
  if (avgElevPer100km < 500) primaryTerrain = 'mostly_flat'
  else if (avgElevPer100km < 1000) primaryTerrain = 'rolling'
  else if (avgElevPer100km < 2000) primaryTerrain = 'hilly'
  else primaryTerrain = 'mountainous'

  // Recent activities for display
  const recentActivities: ActivityPreview[] = activities.slice(0, 10).map(a => ({
    id: a.id,
    name: a.name ?? 'Ride',
    type: a.type ?? 'Ride',
    date: a.date.toISOString(),
    distanceKm: metersToKm(a.distanceMeters ?? 0),
    movingTimeMinutes: secondsToMinutes(a.movingTimeSeconds ?? 0),
    elevationGainM: a.elevationGainMeters ?? 0,
    avgSpeedKph: mpsToKph(a.averageSpeedMps ?? 0),
    avgPowerWatts: a.averageWatts ?? undefined,
  }))

  const summary: ActivitySummary = {
    totalRides: activities.length,
    totalDistanceKm,
    totalElevationGainM,
    avgDistanceKm,
    avgElevationGainM,
    avgSpeedKph,
    avgPowerWatts,
    estimatedFTP,
    fitnessLevel: fitnessLevel as ActivitySummary['fitnessLevel'],
    primaryTerrain: primaryTerrain as ActivitySummary['primaryTerrain'],
    weeklyHours,
    monthlyDistanceKm: totalDistanceKm / 12,
    recentActivities,
  }

  // Persist ride analysis for recommendations
  await prisma.rideAnalysis.upsert({
    where: { interviewId: interview.id },
    update: {
      totalActivities: summary.totalRides,
      totalDistanceKm: summary.totalDistanceKm,
      totalElevationGainM: summary.totalElevationGainM,
      avgDistanceKm: summary.avgDistanceKm,
      avgElevationGainM: summary.avgElevationGainM,
      avgSpeedKph: summary.avgSpeedKph,
      avgPowerWatts: summary.avgPowerWatts,
      estimatedFTP: summary.estimatedFTP,
      fitnessLevel: summary.fitnessLevel,
      primaryTerrain: summary.primaryTerrain,
      weeklyHours: summary.weeklyHours,
      monthlyDistanceKm: summary.monthlyDistanceKm,
    },
    create: {
      interviewId: interview.id,
      totalActivities: summary.totalRides,
      totalDistanceKm: summary.totalDistanceKm,
      totalElevationGainM: summary.totalElevationGainM,
      avgDistanceKm: summary.avgDistanceKm,
      avgElevationGainM: summary.avgElevationGainM,
      avgSpeedKph: summary.avgSpeedKph,
      avgPowerWatts: summary.avgPowerWatts,
      estimatedFTP: summary.estimatedFTP,
      fitnessLevel: summary.fitnessLevel,
      primaryTerrain: summary.primaryTerrain,
      weeklyHours: summary.weeklyHours,
      monthlyDistanceKm: summary.monthlyDistanceKm,
    },
  })

  return NextResponse.json(summary)
}
