'use client'

import { useState } from 'react'
import type { InterviewData } from '@/types'
import { RIDING_STYLES } from '@/types'
import { cn } from '@/lib/utils'

interface StepProps {
  data: InterviewData
  interviewId: string
  onNext: (data: Partial<InterviewData>) => void
}

const TERRAIN_OPTIONS = [
  { value: 'mostly_flat', label: 'Mostly Flat', icon: '〰️', desc: 'Less than 500m elevation per 100km' },
  { value: 'rolling', label: 'Rolling Hills', icon: '〜', desc: 'Moderate climbs, nothing too steep' },
  { value: 'hilly', label: 'Hilly', icon: '⛰️', desc: 'Regular steep climbs, 1000–2000m per 100km' },
  { value: 'mountainous', label: 'Mountainous', icon: '🏔️', desc: 'Big alpine climbs, 2000m+ per 100km' },
  { value: 'mixed', label: 'Mixed', icon: '🗺️', desc: 'Depends on the day — all of the above' },
]

const GROUP_OPTIONS = [
  { value: 'mostly_solo', label: 'Solo', icon: '🧘', desc: 'I prefer riding alone at my own pace' },
  { value: 'mixed', label: 'Both', icon: '↔️', desc: 'Mix of solo and group rides' },
  { value: 'mostly_group', label: 'Group Rides', icon: '👥', desc: 'I love riding with others' },
]

export function RidingStyleStep({ data, onNext }: StepProps) {
  const [primaryStyle, setPrimaryStyle] = useState<string>(
    (data.ridingStyle as { primaryStyle?: string })?.primaryStyle ?? '',
  )
  const [terrain, setTerrain] = useState<string>(
    (data.ridingStyle as { terrain?: string })?.terrain ?? '',
  )
  const [groupVsSolo, setGroupVsSolo] = useState<string>(
    (data.ridingStyle as { groupVsSolo?: string })?.groupVsSolo ?? '',
  )

  const isValid = primaryStyle && terrain && groupVsSolo

  return (
    <div className="space-y-10 animate-slide-up">
      <div>
        <h1 className="text-3xl font-bold text-stone-900 mb-3">
          How do you ride?
        </h1>
        <p className="text-lg text-stone-500">
          Your riding style drives everything — frame geometry, components, tire clearance.
        </p>
      </div>

      {/* Primary style */}
      <div>
        <label className="block text-lg font-semibold text-stone-800 mb-4">
          What best describes your riding?
        </label>
        <div className="grid grid-cols-1 gap-3">
          {RIDING_STYLES.map(style => (
            <button
              key={style.value}
              onClick={() => setPrimaryStyle(style.value)}
              className={cn('selection-card', primaryStyle === style.value && 'selected')}
            >
              <div className="flex items-center gap-4">
                <span className="text-3xl">{style.icon}</span>
                <div className="text-left">
                  <div className="font-semibold text-stone-800">{style.label}</div>
                  <div className="text-sm text-stone-500">{style.desc}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Terrain */}
      <div>
        <label className="block text-lg font-semibold text-stone-800 mb-4">
          What's your typical terrain?
        </label>
        <div className="grid grid-cols-1 gap-3">
          {TERRAIN_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setTerrain(opt.value)}
              className={cn('selection-card', terrain === opt.value && 'selected')}
            >
              <div className="flex items-center gap-4">
                <span className="text-2xl">{opt.icon}</span>
                <div className="text-left">
                  <div className="font-semibold text-stone-800">{opt.label}</div>
                  <div className="text-sm text-stone-500">{opt.desc}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Group vs solo */}
      <div>
        <label className="block text-lg font-semibold text-stone-800 mb-4">
          Solo or group riding?
        </label>
        <div className="grid grid-cols-3 gap-3">
          {GROUP_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setGroupVsSolo(opt.value)}
              className={cn('selection-card text-center', groupVsSolo === opt.value && 'selected')}
            >
              <div className="text-2xl mb-2">{opt.icon}</div>
              <div className="font-semibold text-stone-800 text-sm">{opt.label}</div>
              <div className="text-xs text-stone-500 mt-1">{opt.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={() => onNext({ ridingStyle: { primaryStyle, terrain, groupVsSolo } as InterviewData['ridingStyle'] })}
        disabled={!isValid}
        className="btn-primary w-full text-lg py-4"
      >
        Continue →
      </button>
    </div>
  )
}
