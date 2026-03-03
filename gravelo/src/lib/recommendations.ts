import { prisma } from './prisma'
import type { InterviewData, ActivitySummary } from '@/types'

interface RecommendationInput {
  interviewData: InterviewData
  activitySummary?: ActivitySummary | null
}

interface ScoredProduct {
  brandName: string
  productName: string
  category: string
  score: number
  reasons: string[]
  priceMin?: number
  priceMax?: number
}

/**
 * Core recommendation engine.
 *
 * Phase 1: Rule-based scoring using interview answers + ride data.
 * Phase 2 (future): Replace/augment with trained ML model using historical
 *   interview → purchase outcome data collected via this application.
 *
 * The scoring system assigns points based on:
 * - Riding style compatibility
 * - Budget alignment
 * - Fitness level requirements
 * - Terrain preferences
 * - Experience level
 */
export async function generateRecommendations(
  interviewId: string,
  input: RecommendationInput,
): Promise<void> {
  const { interviewData, activitySummary } = input
  const { ridingStyle, goalsAndBudget, ridingExperience } = interviewData

  // Determine effective fitness level
  const fitnessLevel = activitySummary?.fitnessLevel
    ?? inferFitnessLevel(ridingExperience)

  // Determine effective terrain profile
  const terrainProfile = activitySummary?.primaryTerrain
    ?? (ridingStyle as { terrain?: string })?.terrain

  // Determine budget bounds
  const { budgetMin, budgetMax } = parseBudget(goalsAndBudget?.budget)

  // Get candidate products from DB
  const products = await prisma.product.findMany({
    include: { brand: true },
    where: { inStock: true },
  })

  const scored: ScoredProduct[] = []

  for (const product of products) {
    const reasons: string[] = []
    let score = 0

    // Style-based scoring
    const styleScore = scoreForStyle(
      product,
      (ridingStyle as { primaryStyle?: string })?.primaryStyle,
      reasons,
    )
    score += styleScore

    // Budget scoring
    if (product.priceMin || product.priceMax) {
      const price = product.priceMin ?? product.priceMax ?? 0
      if (price >= budgetMin && price <= budgetMax) {
        score += 20
        reasons.push('Within your budget')
      } else if (price < budgetMin) {
        score += 10
        reasons.push('Below your budget — great value option')
      }
    }

    // Fitness level scoring
    if (fitnessLevel) {
      const fitnessScore = scoreForFitness(product, fitnessLevel, reasons)
      score += fitnessScore
    }

    // Terrain scoring
    if (terrainProfile) {
      const terrainScore = scoreForTerrain(product, terrainProfile, reasons)
      score += terrainScore
    }

    // Power data scoring (if available)
    if (activitySummary?.avgPowerWatts && activitySummary.avgPowerWatts > 200) {
      const tags = JSON.parse(product.tags ?? '[]') as string[]
      if (tags.includes('race') || tags.includes('aero')) {
        score += 15
        reasons.push(`Matches your power output (avg ${Math.round(activitySummary.avgPowerWatts)}w)`)
      }
    }

    if (score > 0 && reasons.length > 0) {
      scored.push({
        brandName: product.brand.name,
        productName: product.name,
        category: product.category,
        score,
        reasons: [...new Set(reasons)],
        priceMin: product.priceMin ?? undefined,
        priceMax: product.priceMax ?? undefined,
      })
    }
  }

  // Sort by score, take top 10
  const top = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)

  // Persist recommendations
  await prisma.recommendation.deleteMany({ where: { interviewId } })

  for (const [i, rec] of top.entries()) {
    await prisma.recommendation.create({
      data: {
        interviewId,
        type: rec.category,
        brand: rec.brandName,
        product: rec.productName,
        reasoningJson: JSON.stringify(rec.reasons),
        priceMin: rec.priceMin,
        priceMax: rec.priceMax,
        priority: top.length - i,
      },
    })
  }
}

function scoreForStyle(
  product: { tags: string | null; category: string },
  style: string | undefined,
  reasons: string[],
): number {
  if (!style) return 0
  const tags = JSON.parse(product.tags ?? '[]') as string[]
  let score = 0

  const styleTagMap: Record<string, string[]> = {
    road_race: ['road', 'race', 'aero'],
    road_endurance: ['road', 'endurance'],
    gravel_race: ['gravel', 'race'],
    gravel_adventure: ['gravel', 'adventure', 'bikepacking'],
    mountain_xc: ['mountain', 'xc'],
    mountain_trail: ['mountain', 'trail'],
    mountain_enduro: ['mountain', 'enduro'],
    bikepacking: ['bikepacking', 'adventure', 'gravel'],
    commute: ['commute', 'road'],
  }

  const targetTags = styleTagMap[style] ?? []
  const matches = tags.filter(t => targetTags.includes(t))

  if (matches.length >= 2) {
    score += 30
    reasons.push(`Designed for your style of riding`)
  } else if (matches.length === 1) {
    score += 15
    reasons.push(`Compatible with your riding style`)
  }

  return score
}

function scoreForFitness(
  product: { tags: string | null; priceMin: number | null },
  level: string,
  reasons: string[],
): number {
  const tags = JSON.parse(product.tags ?? '[]') as string[]
  let score = 0

  if ((level === 'competitive' || level === 'elite') && tags.includes('race')) {
    score += 20
    reasons.push('Designed for your performance level')
  }

  if ((level === 'beginner' || level === 'recreational') && !tags.includes('race')) {
    score += 10
    reasons.push('Well-suited for your current riding level')
  }

  return score
}

function scoreForTerrain(
  product: { tags: string | null },
  terrain: string,
  reasons: string[],
): number {
  const tags = JSON.parse(product.tags ?? '[]') as string[]
  let score = 0

  if (terrain === 'mountainous' && (tags.includes('mountain') || tags.includes('gravel'))) {
    score += 15
    reasons.push('Built for climbing and technical terrain')
  }

  if (terrain === 'mostly_flat' && (tags.includes('aero') || tags.includes('road'))) {
    score += 15
    reasons.push('Optimized for flat, fast riding')
  }

  if (terrain === 'mixed' && tags.includes('gravel')) {
    score += 15
    reasons.push('Versatile for mixed terrain riding')
  }

  return score
}

function parseBudget(budget: string | undefined): { budgetMin: number; budgetMax: number } {
  const ranges: Record<string, [number, number]> = {
    under_1000: [0, 1000],
    '1000_3000': [1000, 3000],
    '3000_5000': [3000, 5000],
    '5000_10000': [5000, 10000],
    over_10000: [10000, 50000],
    flexible: [0, 50000],
  }
  const [min, max] = ranges[budget ?? 'flexible'] ?? [0, 50000]
  return { budgetMin: min, budgetMax: max }
}

function inferFitnessLevel(ridingExperience: InterviewData['ridingExperience']): string {
  const years = parseInt(ridingExperience?.yearsRiding ?? '0')
  const avgDist = parseInt(ridingExperience?.avgRideDistanceKm ?? '0')

  if (years >= 5 && avgDist >= 80) return 'competitive'
  if (years >= 3 && avgDist >= 50) return 'enthusiast'
  if (years >= 1 && avgDist >= 20) return 'recreational'
  return 'beginner'
}

/**
 * Future ML integration point.
 *
 * Once sufficient data is collected (customer interviews + purchase outcomes),
 * this function can be replaced with calls to a trained model:
 *
 * Option A: Python microservice (FastAPI + scikit-learn / XGBoost)
 *   - Train on (interview_features, ride_features) → product_category + brand
 *   - Deploy as sidecar service, call via REST
 *
 * Option B: TensorFlow.js in-process
 *   - Load TFJS model directly in Node.js
 *   - Lower latency, no additional service
 *
 * Option C: Cloud ML (AWS SageMaker, GCP Vertex AI, Azure ML)
 *   - Best for large scale, managed infrastructure
 *
 * Training data schema (what to collect):
 * - Interview answers (normalized categorical + numerical features)
 * - Activity features (avg power, terrain type distribution, weekly hours, etc.)
 * - Outcome: what the customer actually purchased
 * - Employee override: whether the employee changed the recommendation
 */
export async function mlRecommendations(
  _features: Record<string, number | string>,
): Promise<ScoredProduct[]> {
  // Placeholder for future ML model inference
  throw new Error('ML model not yet trained — using rule-based recommendations')
}
