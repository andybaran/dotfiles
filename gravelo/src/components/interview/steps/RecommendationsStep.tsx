'use client'

import { useEffect, useState } from 'react'
import type { InterviewData, ProductRecommendation } from '@/types'
import { formatCurrency } from '@/lib/utils'
import { Star, Loader2, ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StepProps {
  data: InterviewData
  interviewId: string
  onNext: (data: Partial<InterviewData>) => void
  onComplete?: () => void
  isLastStep?: boolean
  isSubmitting?: boolean
}

const CATEGORY_LABELS: Record<string, string> = {
  frame: 'Frames',
  wheels: 'Wheels',
  hubs: 'Hubs',
  bb: 'Bottom Brackets',
  headset: 'Headsets',
  crankset: 'Cranksets',
  seatpost: 'Seatposts',
  handlebar: 'Handlebars',
  accessories: 'Accessories',
}

function RecommendationCard({ rec, rank }: { rec: ProductRecommendation; rank: number }) {
  const [expanded, setExpanded] = useState(rank <= 2)

  return (
    <div className={cn(
      'bg-white rounded-2xl border-2 overflow-hidden transition-all',
      rank === 1 ? 'border-brand-400 shadow-md' : 'border-stone-100',
    )}>
      {rank === 1 && (
        <div className="bg-brand-500 text-white text-sm font-semibold px-4 py-2 flex items-center gap-2">
          <Star className="w-4 h-4 fill-white" />
          Top Recommendation
        </div>
      )}
      <div className="p-5">
        <div className="flex justify-between items-start gap-3">
          <div className="flex-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1">
              {CATEGORY_LABELS[rec.type] ?? rec.type}
            </div>
            <div className="font-bold text-stone-500 text-sm">{rec.brand}</div>
            <div className="font-bold text-stone-900 text-lg leading-tight">{rec.product}</div>
          </div>
          {(rec.priceMin || rec.priceMax) && (
            <div className="text-right shrink-0">
              <div className="font-bold text-stone-900">
                {rec.priceMin && rec.priceMax
                  ? `${formatCurrency(rec.priceMin)} – ${formatCurrency(rec.priceMax)}`
                  : rec.priceMin
                  ? `From ${formatCurrency(rec.priceMin)}`
                  : `Up to ${formatCurrency(rec.priceMax!)}`}
              </div>
              <div className="text-xs text-stone-400">suggested retail</div>
            </div>
          )}
        </div>

        {rec.description && (
          <p className="text-stone-600 text-sm mt-3">{rec.description}</p>
        )}

        {rec.reasons.length > 0 && (
          <div className="mt-4">
            <button
              onClick={() => setExpanded(e => !e)}
              className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
            >
              Why we recommend this
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {expanded && (
              <ul className="mt-3 space-y-1.5">
                {rec.reasons.map((reason, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-stone-600">
                    <span className="text-brand-500 mt-0.5">✓</span>
                    {reason}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export function RecommendationsStep({ data, interviewId, onComplete, isSubmitting }: StepProps) {
  const [recommendations, setRecommendations] = useState<ProductRecommendation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const generate = async () => {
      try {
        // Trigger recommendation generation
        const res = await fetch(`/api/recommendations`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ interviewId }),
        })

        if (!res.ok) throw new Error('Failed to generate recommendations')

        const json = await res.json()
        setRecommendations(json.recommendations)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    generate()
  }, [interviewId])

  if (loading) {
    return (
      <div className="space-y-8 animate-fade-in text-center py-16">
        <div className="w-16 h-16 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto" />
        <div>
          <h2 className="text-xl font-semibold text-stone-800 mb-2">Building your recommendations</h2>
          <p className="text-stone-500">Matching your profile to our inventory...</p>
        </div>
      </div>
    )
  }

  if (error || recommendations.length === 0) {
    return (
      <div className="space-y-6 animate-slide-up text-center py-12">
        <div className="text-5xl">🤔</div>
        <div>
          <h2 className="text-2xl font-bold text-stone-900 mb-2">We're working on your recommendations</h2>
          <p className="text-stone-500">Our team will review your profile and get back to you shortly with personalized suggestions.</p>
        </div>
        <button onClick={onComplete} disabled={isSubmitting} className="btn-primary px-8 py-4">
          {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Complete Interview'}
        </button>
      </div>
    )
  }

  // Group by category priority
  const frames = recommendations.filter(r => r.type === 'frame')
  const wheels = recommendations.filter(r => r.type === 'wheels')
  const others = recommendations.filter(r => !['frame', 'wheels'].includes(r.type))

  return (
    <div className="space-y-8 animate-slide-up">
      <div>
        <h1 className="text-3xl font-bold text-stone-900 mb-3">
          Your personalized picks
        </h1>
        <p className="text-lg text-stone-500">
          Based on your profile{Object.values(data.fitnessConnections ?? {}).some(Boolean) ? ' and ride data' : ''}, here's what we recommend.
        </p>
      </div>

      {frames.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-stone-800 mb-4">Frames</h2>
          <div className="space-y-4">
            {frames.map((rec, i) => (
              <RecommendationCard key={rec.id} rec={rec} rank={i + 1} />
            ))}
          </div>
        </div>
      )}

      {wheels.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-stone-800 mb-4">Wheels</h2>
          <div className="space-y-4">
            {wheels.map((rec, i) => (
              <RecommendationCard key={rec.id} rec={rec} rank={i + 1} />
            ))}
          </div>
        </div>
      )}

      {others.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-stone-800 mb-4">Components &amp; Accessories</h2>
          <div className="space-y-4">
            {others.map((rec, i) => (
              <RecommendationCard key={rec.id} rec={rec} rank={i + 1} />
            ))}
          </div>
        </div>
      )}

      <div className="bg-stone-100 rounded-2xl p-5 text-center">
        <p className="text-stone-600 text-sm mb-4">
          These recommendations are generated based on your answers and ride data. Your shop expert will review and refine them before your follow-up.
        </p>
        <button
          onClick={onComplete}
          disabled={isSubmitting}
          className="btn-primary px-8 py-4 inline-flex items-center gap-2"
        >
          {isSubmitting ? (
            <><Loader2 className="w-5 h-5 animate-spin" /> Saving...</>
          ) : (
            '✓ Complete & Save'
          )}
        </button>
      </div>
    </div>
  )
}
