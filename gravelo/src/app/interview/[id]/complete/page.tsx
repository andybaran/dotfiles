import Link from 'next/link'
import { CheckCircle2, Home, Bike } from 'lucide-react'

export default function InterviewCompletePage({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-screen bg-stone-900 flex flex-col items-center justify-center px-6 text-center">
      <div className="animate-slide-up max-w-lg">
        <div className="w-20 h-20 bg-brand-500 rounded-full flex items-center justify-center mx-auto mb-8">
          <CheckCircle2 className="w-10 h-10 text-white" />
        </div>

        <h1 className="text-4xl font-bold text-white mb-4">
          All done!
        </h1>
        <p className="text-xl text-stone-400 mb-8">
          Your consultation has been saved. Our team will review your profile and recommendations and reach out to discuss the perfect build for you.
        </p>

        <div className="bg-stone-800/50 border border-stone-700 rounded-2xl p-6 mb-8 text-left">
          <h3 className="text-white font-semibold mb-3">What happens next:</h3>
          <ol className="space-y-3 text-stone-400 text-sm">
            <li className="flex items-start gap-2">
              <span className="bg-brand-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</span>
              Our experts review your answers and ride data
            </li>
            <li className="flex items-start gap-2">
              <span className="bg-brand-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</span>
              We finalize your personalized recommendations
            </li>
            <li className="flex items-start gap-2">
              <span className="bg-brand-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</span>
              We'll follow up to discuss your ideal build and pricing
            </li>
          </ol>
        </div>

        <div className="flex flex-col gap-3">
          <Link
            href={`/interview/${params.id}`}
            className="btn-primary inline-flex items-center gap-2 justify-center py-4"
          >
            <Bike className="w-5 h-5" />
            View My Recommendations
          </Link>
          <Link
            href="/dashboard"
            className="bg-stone-800 hover:bg-stone-700 text-white font-semibold px-6 py-4 rounded-xl border border-stone-700 transition-all inline-flex items-center gap-2 justify-center"
          >
            <Home className="w-5 h-5" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
