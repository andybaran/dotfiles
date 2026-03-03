'use client'

import { useState } from 'react'
import type { InterviewData } from '@/types'
import { User, Mail, Phone } from 'lucide-react'

interface StepProps {
  data: InterviewData
  interviewId: string
  onNext: (data: Partial<InterviewData>) => void
  onComplete?: () => void
  isSubmitting?: boolean
  isLastStep?: boolean
}

export function CustomerInfoStep({ data, onNext }: StepProps) {
  const [form, setForm] = useState({
    firstName: data.customerInfo?.firstName ?? '',
    lastName: data.customerInfo?.lastName ?? '',
    email: data.customerInfo?.email ?? '',
    phone: data.customerInfo?.phone ?? '',
  })

  const isValid = form.firstName.trim().length > 0 && form.lastName.trim().length > 0

  return (
    <div className="space-y-8 animate-slide-up">
      <div>
        <h1 className="text-3xl font-bold text-stone-900 mb-3">
          Welcome! Let's get started.
        </h1>
        <p className="text-lg text-stone-500">
          Tell us a bit about yourself so we can tailor this experience.
        </p>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">
              First Name <span className="text-brand-500">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
              <input
                type="text"
                value={form.firstName}
                onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))}
                placeholder="Alex"
                className="input-field pl-10"
                autoComplete="given-name"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">
              Last Name <span className="text-brand-500">*</span>
            </label>
            <input
              type="text"
              value={form.lastName}
              onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))}
              placeholder="Johnson"
              className="input-field"
              autoComplete="family-name"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-2">
            Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
            <input
              type="email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="alex@example.com"
              className="input-field pl-10"
              autoComplete="email"
            />
          </div>
          <p className="text-xs text-stone-400 mt-1">Used to send your personalized recommendations</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-2">
            Phone
          </label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
            <input
              type="tel"
              value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              placeholder="(555) 000-0000"
              className="input-field pl-10"
              autoComplete="tel"
            />
          </div>
        </div>
      </div>

      <button
        onClick={() => onNext({ customerInfo: form })}
        disabled={!isValid}
        className="btn-primary w-full text-lg py-4"
      >
        Let's go →
      </button>
    </div>
  )
}
