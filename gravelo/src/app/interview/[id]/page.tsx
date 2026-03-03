import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { InterviewWizard } from '@/components/interview/InterviewWizard'
import { formatDate, formatCurrency } from '@/lib/utils'
import { ArrowLeft, CheckCircle2, Clock } from 'lucide-react'

interface Props {
  params: { id: string }
}

export default async function InterviewDetailPage({ params }: Props) {
  const interview = await prisma.interview.findUnique({
    where: { id: params.id },
    include: {
      customer: true,
      recommendations: {
        orderBy: { priority: 'desc' },
      },
      answers: true,
      rideAnalysis: true,
    },
  })

  if (!interview) notFound()

  // If interview is in progress, show the wizard
  if (interview.status === 'in_progress') {
    return <InterviewWizard interviewId={interview.id} customerId={interview.customerId} />
  }

  // Otherwise show the completed view
  return (
    <div className="min-h-screen bg-stone-50">
      <header className="bg-white border-b border-stone-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <Link href="/dashboard" className="btn-ghost p-2 rounded-xl">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-stone-900">
              {interview.customer.firstName} {interview.customer.lastName}
            </h1>
            <p className="text-sm text-stone-500">{formatDate(interview.createdAt)}</p>
          </div>
          <span className={`ml-auto text-sm font-semibold px-3 py-1.5 rounded-full ${
            interview.status === 'completed'
              ? 'bg-brand-100 text-brand-700'
              : 'bg-amber-100 text-amber-700'
          }`}>
            {interview.status === 'completed' ? (
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Complete
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> In Progress
              </span>
            )}
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {/* Customer summary */}
        <div className="card">
          <h2 className="font-bold text-stone-800 text-lg mb-4">Customer Details</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            {interview.customer.email && (
              <div>
                <div className="text-stone-500 font-medium mb-1">Email</div>
                <div className="text-stone-900">{interview.customer.email}</div>
              </div>
            )}
            {interview.customer.phone && (
              <div>
                <div className="text-stone-500 font-medium mb-1">Phone</div>
                <div className="text-stone-900">{interview.customer.phone}</div>
              </div>
            )}
          </div>
        </div>

        {/* Ride analysis */}
        {interview.rideAnalysis && (
          <div className="card">
            <h2 className="font-bold text-stone-800 text-lg mb-4">Ride Analysis</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="text-stone-500 text-sm mb-1">Fitness Level</div>
                <div className="font-semibold text-stone-900 capitalize">{interview.rideAnalysis.fitnessLevel}</div>
              </div>
              <div>
                <div className="text-stone-500 text-sm mb-1">Total Rides</div>
                <div className="font-semibold text-stone-900">{interview.rideAnalysis.totalActivities}</div>
              </div>
              <div>
                <div className="text-stone-500 text-sm mb-1">Total Distance</div>
                <div className="font-semibold text-stone-900">{Math.round(interview.rideAnalysis.totalDistanceKm)} km</div>
              </div>
              {interview.rideAnalysis.estimatedFTP && (
                <div>
                  <div className="text-stone-500 text-sm mb-1">Est. FTP</div>
                  <div className="font-semibold text-stone-900">{Math.round(interview.rideAnalysis.estimatedFTP)}w</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {interview.recommendations.length > 0 && (
          <div>
            <h2 className="font-bold text-stone-800 text-lg mb-4">
              Recommendations ({interview.recommendations.length})
            </h2>
            <div className="space-y-4">
              {interview.recommendations.map((rec, i) => {
                const reasons = rec.reasoningJson ? JSON.parse(rec.reasoningJson) as string[] : []
                return (
                  <div key={rec.id} className={`card ${i === 0 ? 'border-brand-300 border-2' : ''}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1">{rec.type}</div>
                        <div className="font-bold text-stone-500">{rec.brand}</div>
                        <div className="font-bold text-stone-900 text-lg">{rec.product}</div>
                        {reasons.length > 0 && (
                          <ul className="mt-2 space-y-1">
                            {reasons.map((r, ri) => (
                              <li key={ri} className="text-sm text-stone-600 flex items-start gap-1.5">
                                <span className="text-brand-500">✓</span> {r}
                              </li>
                            ))}
                          </ul>
                        )}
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
                        </div>
                      )}
                    </div>

                    {rec.employeeNotes && (
                      <div className="mt-4 pt-4 border-t border-stone-100">
                        <div className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-1">Staff Notes</div>
                        <p className="text-sm text-stone-600">{rec.employeeNotes}</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {interview.notes && (
          <div className="card">
            <h2 className="font-bold text-stone-800 text-lg mb-2">Staff Notes</h2>
            <p className="text-stone-600">{interview.notes}</p>
          </div>
        )}
      </main>
    </div>
  )
}
