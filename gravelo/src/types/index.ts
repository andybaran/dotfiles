export type RidingStyle =
  | 'road_race'
  | 'road_endurance'
  | 'gravel_race'
  | 'gravel_adventure'
  | 'mountain_xc'
  | 'mountain_trail'
  | 'mountain_enduro'
  | 'bikepacking'
  | 'commute'
  | 'not_sure'

export type Terrain = 'mostly_flat' | 'rolling' | 'hilly' | 'mountainous' | 'mixed'

export type ExperienceLevel = 'beginner' | 'recreational' | 'enthusiast' | 'competitive' | 'elite'

export type BudgetRange =
  | 'under_1000'
  | '1000_3000'
  | '3000_5000'
  | '5000_10000'
  | 'over_10000'
  | 'flexible'

export type PurchaseIntent = 'today' | 'month' | 'exploring'

export type BikeType = 'full_build' | 'frame_only' | 'component_upgrade' | 'wheels_only' | 'not_sure'

export interface CustomerInfo {
  firstName: string
  lastName: string
  email: string
  phone: string
}

export interface RidingExperience {
  yearsRiding: string
  currentBikes: string
  weeksPerYear: string
  avgRideDistanceKm: string
  longestRideKm: string
  annualDistanceKm: string
  hasRacedBefore: boolean
  fitnessGoal: string
}

export interface RidingStyle {
  primaryStyle: RidingStyle
  terrain: Terrain
  groupVsSolo: 'mostly_solo' | 'mixed' | 'mostly_group'
  typicalRideTypes: string[]
  events: string
}

export interface GoalsAndBudget {
  lookingFor: BikeType
  primaryGoals: string[]
  budget: BudgetRange
  purchaseIntent: PurchaseIntent
  knownWants: string
  dealbreakers: string
  currentPainPoints: string
}

export interface FitnessConnections {
  strava: boolean
  garmin: boolean
  wahoo: boolean
  trainingpeaks: boolean
}

export interface InterviewData {
  customerInfo: Partial<CustomerInfo>
  ridingExperience: Partial<RidingExperience>
  ridingStyle: Partial<RidingStyle & { primaryStyle: string }>
  goalsAndBudget: Partial<GoalsAndBudget>
  fitnessConnections: Partial<FitnessConnections>
}

export interface ActivitySummary {
  totalRides: number
  totalDistanceKm: number
  totalElevationGainM: number
  avgDistanceKm: number
  avgElevationGainM: number
  avgSpeedKph: number
  avgPowerWatts?: number
  estimatedFTP?: number
  fitnessLevel?: ExperienceLevel
  primaryTerrain?: Terrain
  weeklyHours?: number
  monthlyDistanceKm?: number
  recentActivities: ActivityPreview[]
}

export interface ActivityPreview {
  id: string
  name: string
  type: string
  date: string
  distanceKm: number
  movingTimeMinutes: number
  elevationGainM: number
  avgSpeedKph: number
  avgPowerWatts?: number
}

export interface ProductRecommendation {
  id: string
  type: string
  brand: string
  product: string
  description?: string
  reasons: string[]
  priceMin?: number
  priceMax?: number
  priority: number
}

export const RIDING_STYLES = [
  { value: 'road_race', label: 'Road Racing', icon: '🏁', desc: 'Criteriums, road races, gran fondos' },
  { value: 'road_endurance', label: 'Road Endurance', icon: '🛣️', desc: 'Long distance, comfort-focused road riding' },
  { value: 'gravel_race', label: 'Gravel Racing', icon: '⚡', desc: 'Gravel events, mixed surface racing' },
  { value: 'gravel_adventure', label: 'Gravel Adventure', icon: '🗺️', desc: 'Bikepacking, exploration, mixed terrain' },
  { value: 'mountain_xc', label: 'Mountain XC', icon: '🏔️', desc: 'Cross country, XC racing' },
  { value: 'mountain_trail', label: 'Trail / All-Mountain', icon: '🌲', desc: 'Technical trails, flow trails, jumps' },
  { value: 'mountain_enduro', label: 'Enduro / DH', icon: '🎯', desc: 'Aggressive descents, enduro racing' },
  { value: 'bikepacking', label: 'Bikepacking', icon: '🏕️', desc: 'Multi-day loaded touring and adventure' },
  { value: 'commute', label: 'Commuting / Urban', icon: '🏙️', desc: 'Daily riding, utility-focused' },
  { value: 'not_sure', label: 'Not Sure Yet', icon: '🤔', desc: 'Still exploring what type of riding I want to do' },
] as const

export const BUDGET_RANGES = [
  { value: 'under_1000', label: 'Under $1,000', desc: 'Great for component upgrades or steel frames' },
  { value: '1000_3000', label: '$1,000 – $3,000', desc: 'Entry to mid-range complete build territory' },
  { value: '3000_5000', label: '$3,000 – $5,000', desc: 'High performance carbon or premium steel/titanium' },
  { value: '5000_10000', label: '$5,000 – $10,000', desc: 'Top-tier builds with premium components' },
  { value: 'over_10000', label: '$10,000+', desc: 'No compromises — the best of everything' },
  { value: 'flexible', label: 'Flexible / Not Sure', desc: 'Show me what\'s right for my riding' },
] as const

export const BRANDS = [
  'Enve', 'Surly', 'Mosaic', 'Forbidden', 'Allied',
  'Chris King', 'White Industries', 'Cane Creek',
  'One Up Components', 'Silca', 'DT Swiss', 'Industry Nine',
] as const
