'use client'

import { useEffect, useState } from 'react'
import type { InterviewData, ActivitySummary } from '@/types'
import { formatDistance, formatDuration } from '@/lib/utils'
import { Bike, Mountain, Timer, Zap, Heart, TrendingUp, AlertCircle } from 'lucide-react'

interface StepProps {
  data: InterviewData
  interviewId: string
  onNext: (data: Partial<InterviewData>) => void
}

interface StatCardProps {
  icon: React.ReactNode
  label: string
  value: string
  sub?: string
}

function StatCard({ icon, label, value, sub }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-stone-100 p-5">
      <div className="flex items-center gap-2 text-stone-500 mb-2">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>
      <div className="text-2xl font-bold text-stone-900">{value}</div>
      {sub && <div className="text-sm text-stone-400 mt-0.5">{sub}</div>}
    </div>
  )
}

const FITNESS_LEVEL_LABELS: Record<string, { label: string; desc: string; color: string }> = {
  beginner: { label: 'Beginner', desc: 'Building base fitness', color: 'bg-sky-100 text-sky-700' },
  recreational: { label: 'Recreational', desc: 'Regular weekend rider', color: 'bg-green-100 text-green-700' },
  enthusiast: { label: 'Enthusiast', desc: 'Serious club rider', color: 'bg-yellow-100 text-yellow-700' },
  competitive: { label: 'Competitive', desc: 'Cat 3-4 / A/B racer', color: 'bg-orange-100 text-orange-700' },
  elite: { label: 'Elite', desc: 'Cat 1-2 / Pro level', color: 'bg-red-100 text-red-700' },
}

export function RideDataReviewStep({ data, interviewId, onNext }: StepProps) {
  const [summary, setSummary] = useState<ActivitySummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const hasConnections = Object.values(data.fitnessConnections ?? {}).some(Boolean)

  useEffect(() => {
    if (!hasConnections) {
      setLoading(false)
      return
    }

    const fetchSummary = async () => {
      try {
        const res = await fetch(`/api/interviews/${interviewId}/activity-summary`)
        if (!res.ok) throw new Error('Failed to load ride data')
        const json = await res.json()
        setSummary(json)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    fetchSummary()
  }, [interviewId, hasConnections])

  if (!hasConnections) {
    return (
      <div className="space-y-8 animate-slide-up">
        <div>
          <h1 className="text-3xl font-bold text-stone-900 mb-3">No platforms connected</h1>
          <p className="text-lg text-stone-500">
            That's totally fine! We'll base recommendations on your answers.
            You can always connect platforms later to refine our suggestions.
          </p>
        </div>
        <button onClick={() => onNext({})} className="btn-primary w-full text-lg py-4">
          See my recommendations →
        </button>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="space-y-8 animate-fade-in text-center py-16">
        <div className="w-16 h-16 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto" />
        <div>
          <h2 className="text-xl font-semibold text-stone-800 mb-2">Analyzing your ride data</h2>
          <p className="text-stone-500">This takes just a moment...</p>
        </div>
      </div>
    )
  }

  if (error || !summary) {
    return (
      <div className="space-y-8 animate-slide-up">
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-5">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-amber-800">Couldn't load ride data</p>
            <p className="text-sm text-amber-700 mt-1">{error ?? 'Please try reconnecting your platforms.'}</p>
          </div>
        </div>
        <button onClick={() => onNext({})} className="btn-primary w-full text-lg py-4">
          Continue without ride data →
        </button>
      </div>
    )
  }

  const fitnessInfo = summary.fitnessLevel ? FITNESS_LEVEL_LABELS[summary.fitnessLevel] : null

  return (
    <div className="space-y-8 animate-slide-up">
      <div>
        <h1 className="text-3xl font-bold text-stone-900 mb-3">
          Your ride data — last 12 months
        </h1>
        <p className="text-lg text-stone-500">
          Here's what we found. This data significantly improves our recommendations.
        </p>
      </div>

      {fitnessInfo && (
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-sm ${fitnessInfo.color}`}>
          <TrendingUp className="w-4 h-4" />
          {fitnessInfo.label} Rider — {fitnessInfo.desc}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <StatCard
          icon={<Bike className="w-4 h-4" />}
          label="Total Rides"
          value={String(summary.totalRides)}
          sub="cycling activities"
        />
        <StatCard
          icon={<Bike className="w-4 h-4" />}
          label="Total Distance"
          value={formatDistance(summary.totalDistanceKm)}
          sub="past 12 months"
        />
        <StatCard
          icon={<Mountain className="w-4 h-4" />}
          label="Total Climbing"
          value={`${Math.round(summary.totalElevationGainM).toLocaleString()}m`}
          sub="elevation gain"
        />
        <StatCard
          icon={<Timer className="w-4 h-4" />}
          label="Avg Ride"
          value={formatDistance(summary.avgDistanceKm)}
          sub={`avg ${formatDuration(summary.avgElevationGainM / 10)}m climbing`}
        />
        {summary.avgPowerWatts && (
          <StatCard
            icon={<Zap className="w-4 h-4" />}
            label="Avg Power"
            value={`${Math.round(summary.avgPowerWatts)}w`}
            sub={summary.estimatedFTP ? `Est. FTP: ${Math.round(summary.estimatedFTP)}w` : undefined}
          />
        )}
        {summary.weeklyHours && (
          <StatCard
            icon={<Timer className="w-4 h-4" />}
            label="Weekly Hours"
            value={`${summary.weeklyHours.toFixed(1)}h`}
            sub="average per week"
          />
        )}
      </div>

      {summary.recentActivities.length > 0 && (
        <div>
          <h3 className="font-semibold text-stone-800 mb-3">Recent activities</h3>
          <div className="space-y-2">
            {summary.recentActivities.slice(0, 5).map(activity => (
              <div key={activity.id} className="bg-white rounded-xl border border-stone-100 px-4 py-3 flex justify-between items-center">
                <div>
                  <div className="font-medium text-stone-800 text-sm">{activity.name}</div>
                  <div className="text-xs text-stone-400">{new Date(activity.date).toLocaleDateString()}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-stone-700">{formatDistance(activity.distanceKm)}</div>
                  <div className="text-xs text-stone-400">{Math.round(activity.elevationGainM)}m ↑</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={() => onNext({})}
        className="btn-primary w-full text-lg py-4"
      >
        Generate my recommendations →
      </button>
    </div>
  )
}
