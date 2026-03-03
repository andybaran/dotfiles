'use client'

import { useState } from 'react'
import type { InterviewData } from '@/types'
import { cn } from '@/lib/utils'

interface StepProps {
  data: InterviewData
  interviewId: string
  onNext: (data: Partial<InterviewData>) => void
  isLastStep?: boolean
}

const YEARS_OPTIONS = [
  { value: '0', label: 'Just starting out' },
  { value: '1', label: '1–2 years' },
  { value: '3', label: '3–5 years' },
  { value: '6', label: '6–10 years' },
  { value: '10', label: '10+ years' },
]

const WEEKLY_RIDES_OPTIONS = [
  { value: '1', label: '1–2 rides' },
  { value: '3', label: '3–4 rides' },
  { value: '5', label: '5–6 rides' },
  { value: '7', label: 'Every day' },
]

const AVG_DISTANCE_OPTIONS = [
  { value: '15', label: 'Under 25 km' },
  { value: '40', label: '25–60 km' },
  { value: '80', label: '60–100 km' },
  { value: '120', label: '100–150 km' },
  { value: '180', label: '150 km+' },
]

export function RidingExperienceStep({ data, onNext }: StepProps) {
  const [form, setForm] = useState({
    yearsRiding: data.ridingExperience?.yearsRiding ?? '',
    currentBikes: data.ridingExperience?.currentBikes ?? '',
    weeksPerYear: data.ridingExperience?.weeksPerYear ?? '48',
    avgRideDistanceKm: data.ridingExperience?.avgRideDistanceKm ?? '',
    longestRideKm: data.ridingExperience?.longestRideKm ?? '',
    hasRacedBefore: data.ridingExperience?.hasRacedBefore ?? false,
    fitnessGoal: data.ridingExperience?.fitnessGoal ?? '',
  })

  const isValid = form.yearsRiding && form.avgRideDistanceKm

  return (
    <div className="space-y-8 animate-slide-up">
      <div>
        <h1 className="text-3xl font-bold text-stone-900 mb-3">
          Tell us about your riding
        </h1>
        <p className="text-lg text-stone-500">
          This helps us understand your experience and what you need from a bike.
        </p>
      </div>

      {/* Years riding */}
      <div>
        <label className="block text-lg font-semibold text-stone-800 mb-4">
          How long have you been cycling?
        </label>
        <div className="grid grid-cols-1 gap-3">
          {YEARS_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setForm(f => ({ ...f, yearsRiding: opt.value }))}
              className={cn('selection-card text-left', form.yearsRiding === opt.value && 'selected')}
            >
              <span className="font-medium text-stone-800">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Current bikes */}
      <div>
        <label className="block text-lg font-semibold text-stone-800 mb-2">
          What bikes do you currently ride?
        </label>
        <p className="text-sm text-stone-500 mb-3">Brand, model, year — whatever you know</p>
        <textarea
          value={form.currentBikes}
          onChange={e => setForm(f => ({ ...f, currentBikes: e.target.value }))}
          placeholder="e.g., 2021 Trek Domane, old steel road bike I built up years ago..."
          rows={3}
          className="input-field resize-none"
        />
      </div>

      {/* Average ride distance */}
      <div>
        <label className="block text-lg font-semibold text-stone-800 mb-4">
          How far is a typical ride for you?
        </label>
        <div className="grid grid-cols-1 gap-3">
          {AVG_DISTANCE_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setForm(f => ({ ...f, avgRideDistanceKm: opt.value }))}
              className={cn('selection-card text-left', form.avgRideDistanceKm === opt.value && 'selected')}
            >
              <span className="font-medium text-stone-800">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Weekly rides */}
      <div>
        <label className="block text-lg font-semibold text-stone-800 mb-4">
          How often do you ride per week?
        </label>
        <div className="grid grid-cols-2 gap-3">
          {WEEKLY_RIDES_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setForm(f => ({ ...f, weeksPerYear: opt.value }))}
              className={cn('selection-card text-center', form.weeksPerYear === opt.value && 'selected')}
            >
              <span className="font-medium text-stone-800">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Racing */}
      <div>
        <label className="block text-lg font-semibold text-stone-800 mb-4">
          Have you ever raced or competed?
        </label>
        <div className="grid grid-cols-2 gap-3">
          {[
            { value: true, label: 'Yes', desc: 'I\'ve done races or events' },
            { value: false, label: 'No', desc: 'I ride for fitness or fun' },
          ].map(opt => (
            <button
              key={String(opt.value)}
              onClick={() => setForm(f => ({ ...f, hasRacedBefore: opt.value }))}
              className={cn('selection-card text-center', form.hasRacedBefore === opt.value && 'selected')}
            >
              <div className="text-xl mb-1">{opt.value ? '🏆' : '🚴'}</div>
              <div className="font-semibold text-stone-800">{opt.label}</div>
              <div className="text-sm text-stone-500">{opt.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Fitness goal */}
      <div>
        <label className="block text-lg font-semibold text-stone-800 mb-2">
          What's your primary cycling goal? <span className="text-stone-400 font-normal text-base">(optional)</span>
        </label>
        <input
          type="text"
          value={form.fitnessGoal}
          onChange={e => setForm(f => ({ ...f, fitnessGoal: e.target.value }))}
          placeholder="e.g., complete a century, get faster on climbs, explore new trails..."
          className="input-field"
        />
      </div>

      <button
        onClick={() => onNext({ ridingExperience: form as InterviewData['ridingExperience'] })}
        disabled={!isValid}
        className="btn-primary w-full text-lg py-4"
      >
        Continue →
      </button>
    </div>
  )
}
