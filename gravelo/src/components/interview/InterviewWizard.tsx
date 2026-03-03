'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { CustomerInfoStep } from './steps/CustomerInfoStep'
import { RidingExperienceStep } from './steps/RidingExperienceStep'
import { RidingStyleStep } from './steps/RidingStyleStep'
import { GoalsAndBudgetStep } from './steps/GoalsAndBudgetStep'
import { FitnessConnectStep } from './steps/FitnessConnectStep'
import { RideDataReviewStep } from './steps/RideDataReviewStep'
import { RecommendationsStep } from './steps/RecommendationsStep'
import type { InterviewData } from '@/types'
import { ChevronLeft, X } from 'lucide-react'

const STEPS = [
  { id: 'customer-info', label: 'About You', component: CustomerInfoStep },
  { id: 'riding-experience', label: 'Your Experience', component: RidingExperienceStep },
  { id: 'riding-style', label: 'How You Ride', component: RidingStyleStep },
  { id: 'goals-budget', label: 'Goals & Budget', component: GoalsAndBudgetStep },
  { id: 'fitness-connect', label: 'Connect Data', component: FitnessConnectStep },
  { id: 'ride-data', label: 'Your Rides', component: RideDataReviewStep },
  { id: 'recommendations', label: 'Recommendations', component: RecommendationsStep },
]

interface InterviewWizardProps {
  interviewId: string
  customerId?: string
}

export function InterviewWizard({ interviewId, customerId }: InterviewWizardProps) {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [data, setData] = useState<InterviewData>({
    customerInfo: {},
    ridingExperience: {},
    ridingStyle: {},
    goalsAndBudget: {},
    fitnessConnections: {},
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const totalSteps = STEPS.length
  const step = STEPS[currentStep]
  const StepComponent = step.component

  const handleNext = useCallback(async (stepData: Partial<InterviewData>) => {
    const updatedData = { ...data, ...stepData }
    setData(updatedData)

    // Persist step data to API
    try {
      await fetch(`/api/interviews/${interviewId}/answers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          step: currentStep,
          stepId: step.id,
          answers: stepData,
        }),
      })
    } catch {
      // Non-blocking — continue even if save fails
      console.warn('Failed to save step data')
    }

    if (currentStep < totalSteps - 1) {
      setCurrentStep(s => s + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [data, currentStep, interviewId, step.id, totalSteps])

  const handleBack = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(s => s - 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [currentStep])

  const handleComplete = useCallback(async () => {
    setIsSubmitting(true)
    try {
      await fetch(`/api/interviews/${interviewId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed' }),
      })
      router.push(`/interview/${interviewId}/complete`)
    } catch {
      setIsSubmitting(false)
    }
  }, [interviewId, router])

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      {/* Top bar */}
      <div className="sticky top-0 z-10 bg-white border-b border-stone-200 px-4 py-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              {currentStep > 0 && (
                <button
                  onClick={handleBack}
                  className="btn-ghost p-2 rounded-xl"
                  aria-label="Go back"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
              <div>
                <h2 className="font-semibold text-stone-900">{step.label}</h2>
                <p className="text-xs text-stone-500">Step {currentStep + 1} of {totalSteps}</p>
              </div>
            </div>
            <button
              onClick={() => router.push('/dashboard')}
              className="btn-ghost p-2 rounded-xl text-stone-400 hover:text-stone-600"
              aria-label="Exit interview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <ProgressBar current={currentStep + 1} total={totalSteps} />
        </div>
      </div>

      {/* Step content */}
      <main className="flex-1 px-4 py-8">
        <div className="max-w-2xl mx-auto animate-fade-in">
          <StepComponent
            data={data}
            interviewId={interviewId}
            onNext={handleNext}
            onComplete={handleComplete}
            isSubmitting={isSubmitting}
            isLastStep={currentStep === totalSteps - 1}
          />
        </div>
      </main>
    </div>
  )
}
