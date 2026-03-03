'use client'

import { useState } from 'react'
import type { InterviewData } from '@/types'
import { BUDGET_RANGES } from '@/types'
import { cn } from '@/lib/utils'

interface StepProps {
  data: InterviewData
  interviewId: string
  onNext: (data: Partial<InterviewData>) => void
}

const BIKE_TYPE_OPTIONS = [
  { value: 'full_build', label: 'Complete New Build', icon: '🚲', desc: 'Frame + all components — a fully built bike' },
  { value: 'frame_only', label: 'Frame Only', icon: '🔩', desc: 'I want to spec my own build' },
  { value: 'component_upgrade', label: 'Component Upgrade', icon: '⚙️', desc: 'Improve my existing bike with better parts' },
  { value: 'wheels_only', label: 'Wheels / Wheelset', icon: '⭕', desc: 'Just looking for new wheels' },
  { value: 'not_sure', label: 'Not Sure Yet', icon: '🤔', desc: 'Help me figure out where to start' },
]

const PURCHASE_INTENT = [
  { value: 'today', label: 'Ready to buy now', desc: 'I\'m serious and ready to commit' },
  { value: 'month', label: 'Within the next month', desc: 'Researching but close to deciding' },
  { value: 'exploring', label: 'Just exploring', desc: 'Early stages, want to learn my options' },
]

const PRIMARY_GOALS = [
  { value: 'performance', label: 'Go faster' },
  { value: 'endurance', label: 'Ride longer' },
  { value: 'comfort', label: 'More comfort' },
  { value: 'weight', label: 'Lighter bike' },
  { value: 'durability', label: 'More durable' },
  { value: 'aesthetics', label: 'Looks great' },
  { value: 'versatility', label: 'More versatile' },
  { value: 'adventure', label: 'Bikepacking ready' },
]

export function GoalsAndBudgetStep({ data, onNext }: StepProps) {
  const [lookingFor, setLookingFor] = useState<string>(data.goalsAndBudget?.lookingFor ?? '')
  const [budget, setBudget] = useState<string>(data.goalsAndBudget?.budget ?? '')
  const [purchaseIntent, setPurchaseIntent] = useState<string>(data.goalsAndBudget?.purchaseIntent ?? '')
  const [primaryGoals, setPrimaryGoals] = useState<string[]>(data.goalsAndBudget?.primaryGoals ?? [])
  const [knownWants, setKnownWants] = useState<string>(data.goalsAndBudget?.knownWants ?? '')
  const [currentPainPoints, setCurrentPainPoints] = useState<string>(data.goalsAndBudget?.currentPainPoints ?? '')

  const toggleGoal = (goal: string) => {
    setPrimaryGoals(prev =>
      prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal],
    )
  }

  const isValid = lookingFor && budget && purchaseIntent

  return (
    <div className="space-y-10 animate-slide-up">
      <div>
        <h1 className="text-3xl font-bold text-stone-900 mb-3">
          Goals &amp; budget
        </h1>
        <p className="text-lg text-stone-500">
          Let's understand what you're shopping for and what matters most.
        </p>
      </div>

      {/* What are you looking for */}
      <div>
        <label className="block text-lg font-semibold text-stone-800 mb-4">
          What are you shopping for?
        </label>
        <div className="grid grid-cols-1 gap-3">
          {BIKE_TYPE_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setLookingFor(opt.value)}
              className={cn('selection-card', lookingFor === opt.value && 'selected')}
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

      {/* Primary goals */}
      <div>
        <label className="block text-lg font-semibold text-stone-800 mb-2">
          What matters most to you? <span className="text-stone-400 font-normal text-base">Select all that apply</span>
        </label>
        <div className="grid grid-cols-2 gap-3">
          {PRIMARY_GOALS.map(goal => (
            <button
              key={goal.value}
              onClick={() => toggleGoal(goal.value)}
              className={cn('selection-card text-center py-4', primaryGoals.includes(goal.value) && 'selected')}
            >
              <span className="font-medium text-stone-800">{goal.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Budget */}
      <div>
        <label className="block text-lg font-semibold text-stone-800 mb-4">
          What's your budget?
        </label>
        <div className="grid grid-cols-1 gap-3">
          {BUDGET_RANGES.map(range => (
            <button
              key={range.value}
              onClick={() => setBudget(range.value)}
              className={cn('selection-card', budget === range.value && 'selected')}
            >
              <div className="flex justify-between items-center">
                <span className="font-semibold text-stone-800">{range.label}</span>
                <span className="text-sm text-stone-500">{range.desc}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div>
        <label className="block text-lg font-semibold text-stone-800 mb-4">
          When are you looking to buy?
        </label>
        <div className="grid grid-cols-1 gap-3">
          {PURCHASE_INTENT.map(opt => (
            <button
              key={opt.value}
              onClick={() => setPurchaseIntent(opt.value)}
              className={cn('selection-card', purchaseIntent === opt.value && 'selected')}
            >
              <div className="font-semibold text-stone-800">{opt.label}</div>
              <div className="text-sm text-stone-500">{opt.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Known wants */}
      <div>
        <label className="block text-lg font-semibold text-stone-800 mb-2">
          Anything specific you know you want? <span className="text-stone-400 font-normal text-base">(optional)</span>
        </label>
        <textarea
          value={knownWants}
          onChange={e => setKnownWants(e.target.value)}
          placeholder="e.g., Enve fork, Chris King headset, wireless shifting, specific frame material..."
          rows={3}
          className="input-field resize-none"
        />
      </div>

      {/* Pain points */}
      <div>
        <label className="block text-lg font-semibold text-stone-800 mb-2">
          What do you dislike about your current setup? <span className="text-stone-400 font-normal text-base">(optional)</span>
        </label>
        <textarea
          value={currentPainPoints}
          onChange={e => setCurrentPainPoints(e.target.value)}
          placeholder="e.g., too heavy, uncomfortable on long rides, not enough tire clearance..."
          rows={3}
          className="input-field resize-none"
        />
      </div>

      <button
        onClick={() => onNext({
          goalsAndBudget: { lookingFor, budget, purchaseIntent, primaryGoals, knownWants, currentPainPoints } as InterviewData['goalsAndBudget'],
        })}
        disabled={!isValid}
        className="btn-primary w-full text-lg py-4"
      >
        Continue →
      </button>
    </div>
  )
}
