'use client'

import { useState } from 'react'
import type { InterviewData } from '@/types'
import { cn } from '@/lib/utils'
import { CheckCircle2, Link, Loader2, SkipForward } from 'lucide-react'

interface StepProps {
  data: InterviewData
  interviewId: string
  onNext: (data: Partial<InterviewData>) => void
}

interface Platform {
  id: 'strava' | 'garmin' | 'wahoo' | 'trainingpeaks'
  name: string
  description: string
  icon: string
  color: string
  authPath: string
}

const PLATFORMS: Platform[] = [
  {
    id: 'strava',
    name: 'Strava',
    description: 'Import ride history, segments, and performance metrics',
    icon: '🟠',
    color: 'hover:border-orange-400 hover:bg-orange-50',
    authPath: '/api/auth/strava',
  },
  {
    id: 'garmin',
    name: 'Garmin Connect',
    description: 'Import detailed GPS data, power, and training load',
    icon: '🔵',
    color: 'hover:border-blue-400 hover:bg-blue-50',
    authPath: '/api/auth/garmin',
  },
  {
    id: 'wahoo',
    name: 'Wahoo',
    description: 'Import ELEMNT ride data and indoor training sessions',
    icon: '🟡',
    color: 'hover:border-yellow-400 hover:bg-yellow-50',
    authPath: '/api/auth/wahoo',
  },
  {
    id: 'trainingpeaks',
    name: 'TrainingPeaks',
    description: 'Import TSS, CTL/ATL, power data, and structured training',
    icon: '🟣',
    color: 'hover:border-purple-400 hover:bg-purple-50',
    authPath: '/api/auth/trainingpeaks',
  },
]

export function FitnessConnectStep({ data, interviewId, onNext }: StepProps) {
  const [connected, setConnected] = useState<Record<string, boolean>>(
    data.fitnessConnections as Record<string, boolean> ?? {},
  )
  const [loading, setLoading] = useState<string | null>(null)

  const handleConnect = async (platform: Platform) => {
    setLoading(platform.id)

    // Open OAuth in a popup
    const width = 600
    const height = 700
    const left = window.screenX + (window.outerWidth - width) / 2
    const top = window.screenY + (window.outerHeight - height) / 2

    const popup = window.open(
      `${platform.authPath}?interviewId=${interviewId}`,
      `${platform.name} Auth`,
      `width=${width},height=${height},left=${left},top=${top}`,
    )

    // Poll for popup close
    const poll = setInterval(() => {
      if (!popup || popup.closed) {
        clearInterval(poll)
        setLoading(null)
        // Check if auth was successful by re-fetching interview state
        checkConnectionStatus(platform.id)
      }
    }, 500)
  }

  const checkConnectionStatus = async (platformId: string) => {
    try {
      const res = await fetch(`/api/interviews/${interviewId}/connections`)
      const data = await res.json()
      if (data.connected?.[platformId]) {
        setConnected(prev => ({ ...prev, [platformId]: true }))
      }
    } catch {
      // ignore
    }
  }

  const anyConnected = Object.values(connected).some(Boolean)

  return (
    <div className="space-y-8 animate-slide-up">
      <div>
        <h1 className="text-3xl font-bold text-stone-900 mb-3">
          Connect your ride data
        </h1>
        <p className="text-lg text-stone-500">
          Linking your fitness platforms lets us analyze your real ride data for much more accurate recommendations.
          <strong className="text-stone-700"> This is optional</strong> — you can skip if you prefer.
        </p>
      </div>

      <div className="bg-brand-50 border border-brand-200 rounded-2xl p-4">
        <p className="text-brand-800 text-sm font-medium">
          🔒 Your data is private and only used to improve your recommendations. We never share it.
        </p>
      </div>

      <div className="space-y-4">
        {PLATFORMS.map(platform => (
          <div
            key={platform.id}
            className={cn(
              'card flex items-center justify-between gap-4 transition-all cursor-default',
              connected[platform.id] ? 'border-brand-300 bg-brand-50' : platform.color,
            )}
          >
            <div className="flex items-center gap-4">
              <span className="text-3xl">{platform.icon}</span>
              <div>
                <div className="font-semibold text-stone-800">{platform.name}</div>
                <div className="text-sm text-stone-500">{platform.description}</div>
              </div>
            </div>

            {connected[platform.id] ? (
              <div className="flex items-center gap-2 text-brand-600 font-medium text-sm shrink-0">
                <CheckCircle2 className="w-5 h-5" />
                Connected
              </div>
            ) : (
              <button
                onClick={() => handleConnect(platform)}
                disabled={loading === platform.id}
                className={cn(
                  'shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-all',
                  'border-stone-200 hover:border-stone-300 bg-white hover:bg-stone-50 text-stone-700',
                  'disabled:opacity-50 disabled:cursor-not-allowed',
                )}
              >
                {loading === platform.id ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Connecting...</>
                ) : (
                  <><Link className="w-4 h-4" /> Connect</>
                )}
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        <button
          onClick={() => onNext({ fitnessConnections: connected as InterviewData['fitnessConnections'] })}
          className="btn-primary w-full text-lg py-4"
        >
          {anyConnected ? 'Continue with connected data →' : 'Continue →'}
        </button>

        {!anyConnected && (
          <button
            onClick={() => onNext({ fitnessConnections: {} })}
            className="btn-ghost w-full flex items-center justify-center gap-2 text-stone-500"
          >
            <SkipForward className="w-4 h-4" />
            Skip — I don't use these platforms
          </button>
        )}
      </div>
    </div>
  )
}
