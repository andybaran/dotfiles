'use client'

import Link from 'next/link'
import { Bike, Users, BarChart3, Zap } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-black flex flex-col">
      {/* Header */}
      <header className="px-6 py-6 border-b border-ink-900">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gold-500 rounded-xl flex items-center justify-center">
            <Bike className="w-6 h-6 text-black" />
          </div>
          <span className="text-white font-bold text-2xl tracking-tight">gravelo</span>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="max-w-2xl animate-slide-up">
          <div className="inline-flex items-center gap-2 bg-gold-950/60 border border-gold-700 text-gold-400 text-sm font-medium px-4 py-2 rounded-full mb-8">
            <Zap className="w-4 h-4" />
            Powered by ride data &amp; expertise
          </div>

          <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight mb-6">
            Find the perfect{' '}
            <span className="text-gold-400">bike</span>{' '}
            for every rider
          </h1>

          <p className="text-xl text-ink-400 mb-12 leading-relaxed">
            A guided interview experience that combines customer preferences
            with real ride data to deliver expert recommendations.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dashboard"
              className="btn-primary text-lg px-8 py-4 inline-flex items-center gap-2 justify-center"
            >
              <Users className="w-5 h-5" />
              Open Dashboard
            </Link>
            <Link
              href="/interview/new"
              className="bg-ink-900 hover:bg-ink-800 active:bg-ink-700 text-white font-semibold text-lg
                         px-8 py-4 rounded-xl border border-ink-700 transition-all duration-150
                         inline-flex items-center gap-2 justify-center"
            >
              <Bike className="w-5 h-5" />
              New Interview
            </Link>
          </div>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 max-w-4xl w-full">
          {[
            {
              icon: Users,
              title: 'Smart Interviews',
              desc: 'Guided questions adapt to each customer\'s experience level and goals.',
            },
            {
              icon: BarChart3,
              title: 'Ride Data Integration',
              desc: 'Pull real data from Strava, Garmin, Wahoo & TrainingPeaks.',
            },
            {
              icon: Zap,
              title: 'Expert Recommendations',
              desc: 'ML-powered suggestions from our curated inventory of premium brands.',
            },
          ].map((f) => (
            <div key={f.title} className="bg-ink-950 border border-ink-800 rounded-2xl p-6 text-left">
              <div className="w-10 h-10 bg-gold-500/10 border border-gold-600/30 rounded-xl flex items-center justify-center mb-4">
                <f.icon className="w-5 h-5 text-gold-400" />
              </div>
              <h3 className="text-white font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-ink-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-6 text-center text-ink-600 text-sm border-t border-ink-900">
        <p>Brands we love: Enve · Surly · Mosaic · Forbidden · Allied · Chris King · White Industries · Cane Creek · One Up · Silca · DT Swiss · Industry Nine</p>
      </footer>
    </div>
  )
}
