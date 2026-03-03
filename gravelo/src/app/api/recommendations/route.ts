import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateRecommendations } from '@/lib/recommendations'
import type { InterviewData, ActivitySummary } from '@/types'

export async function POST(request: Request) {
  const { interviewId } = await request.json()

  if (!interviewId) {
    return NextResponse.json({ error: 'interviewId required' }, { status: 400 })
  }

  const interview = await prisma.interview.findUnique({
    where: { id: interviewId },
    include: {
      answers: true,
      rideAnalysis: true,
    },
  })

  if (!interview) {
    return NextResponse.json({ error: 'Interview not found' }, { status: 404 })
  }

  // Reconstruct interview data from saved answers
  const interviewData: InterviewData = {
    customerInfo: {},
    ridingExperience: {},
    ridingStyle: {},
    goalsAndBudget: {},
    fitnessConnections: {},
  }

  for (const answer of interview.answers) {
    const [section, key] = answer.questionKey.split('.')
    if (section && key) {
      const value = JSON.parse(answer.answer)
      const sectionKey = section as keyof InterviewData
      if (sectionKey in interviewData) {
        ;(interviewData[sectionKey] as Record<string, unknown>)[key] = value
      }
    }
  }

  // Build activity summary from ride analysis if available
  let activitySummary: ActivitySummary | null = null
  if (interview.rideAnalysis) {
    const ra = interview.rideAnalysis
    activitySummary = {
      totalRides: ra.totalActivities,
      totalDistanceKm: ra.totalDistanceKm,
      totalElevationGainM: ra.totalElevationGainM,
      avgDistanceKm: ra.avgDistanceKm,
      avgElevationGainM: ra.avgElevationGainM,
      avgSpeedKph: ra.avgSpeedKph,
      avgPowerWatts: ra.avgPowerWatts ?? undefined,
      estimatedFTP: ra.estimatedFTP ?? undefined,
      fitnessLevel: ra.fitnessLevel as ActivitySummary['fitnessLevel'],
      primaryTerrain: ra.primaryTerrain as ActivitySummary['primaryTerrain'],
      weeklyHours: ra.weeklyHours ?? undefined,
      monthlyDistanceKm: ra.monthlyDistanceKm ?? undefined,
      recentActivities: [],
    }
  }

  await generateRecommendations(interviewId, { interviewData, activitySummary })

  const recommendations = await prisma.recommendation.findMany({
    where: { interviewId },
    orderBy: { priority: 'desc' },
  })

  const formatted = recommendations.map(rec => ({
    id: rec.id,
    type: rec.type,
    brand: rec.brand,
    product: rec.product,
    description: rec.description,
    reasons: rec.reasoningJson ? JSON.parse(rec.reasoningJson) : [],
    priceMin: rec.priceMin,
    priceMax: rec.priceMax,
    priority: rec.priority,
  }))

  return NextResponse.json({ recommendations: formatted })
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const interviewId = searchParams.get('interviewId')

  const where = interviewId ? { interviewId } : {}

  const recommendations = await prisma.recommendation.findMany({
    where,
    orderBy: [{ interviewId: 'asc' }, { priority: 'desc' }],
  })

  return NextResponse.json({ recommendations })
}
