'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Bike, Users, Plus, Clock, CheckCircle2, TrendingUp, Search } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface Interview {
  id: string
  status: string
  createdAt: string
  completedAt?: string
  customer: {
    firstName: string
    lastName: string
    email?: string
  }
  _count: { recommendations: number }
}

interface Stats {
  total: number
  completed: number
  inProgress: number
  thisWeek: number
}

export default function DashboardPage() {
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [stats, setStats] = useState<Stats>({ total: 0, completed: 0, inProgress: 0, thisWeek: 0 })
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/interviews')
      .then(r => r.json())
      .then(data => {
        setInterviews(data.interviews ?? [])
        setStats(data.stats ?? { total: 0, completed: 0, inProgress: 0, thisWeek: 0 })
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const filtered = interviews.filter(i => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      i.customer.firstName.toLowerCase().includes(q) ||
      i.customer.lastName.toLowerCase().includes(q) ||
      i.customer.email?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="bg-stone-900 text-white px-6 py-5">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center">
              <Bike className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl">gravelo</span>
          </div>
          <Link href="/interview/new" className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            New Interview
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Interviews', value: stats.total, icon: Users, color: 'text-stone-600' },
            { label: 'Completed', value: stats.completed, icon: CheckCircle2, color: 'text-brand-600' },
            { label: 'In Progress', value: stats.inProgress, icon: Clock, color: 'text-amber-600' },
            { label: 'This Week', value: stats.thisWeek, icon: TrendingUp, color: 'text-blue-600' },
          ].map(stat => (
            <div key={stat.label} className="card">
              <div className="flex items-center gap-2 text-stone-500 mb-2">
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
                <span className="text-xs font-medium">{stat.label}</span>
              </div>
              <div className="text-3xl font-bold text-stone-900">{stat.value}</div>
            </div>
          ))}
        </div>

        {/* Interviews list */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-stone-900">Recent Interviews</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="search"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search customers..."
                className="input-field pl-9 py-2 text-sm w-64"
              />
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="card animate-pulse">
                  <div className="h-5 bg-stone-200 rounded w-48 mb-2" />
                  <div className="h-4 bg-stone-100 rounded w-32" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="card text-center py-16">
              <div className="text-4xl mb-4">🚲</div>
              <h3 className="text-xl font-semibold text-stone-800 mb-2">
                {search ? 'No matching interviews' : 'No interviews yet'}
              </h3>
              <p className="text-stone-500 mb-6">
                {search ? 'Try a different search term.' : 'Start your first customer interview to get going.'}
              </p>
              {!search && (
                <Link href="/interview/new" className="btn-primary inline-flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Start First Interview
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map(interview => (
                <Link
                  key={interview.id}
                  href={`/interview/${interview.id}`}
                  className="card flex items-center justify-between gap-4 hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-brand-100 rounded-full flex items-center justify-center text-brand-700 font-bold">
                      {interview.customer.firstName[0]}{interview.customer.lastName[0]}
                    </div>
                    <div>
                      <div className="font-semibold text-stone-900">
                        {interview.customer.firstName} {interview.customer.lastName}
                      </div>
                      <div className="text-sm text-stone-500">
                        {interview.customer.email && <span>{interview.customer.email} · </span>}
                        {formatDate(interview.createdAt)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {interview._count.recommendations > 0 && (
                      <span className="text-xs font-medium bg-brand-100 text-brand-700 px-2 py-1 rounded-full">
                        {interview._count.recommendations} recommendations
                      </span>
                    )}
                    <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                      interview.status === 'completed'
                        ? 'bg-brand-100 text-brand-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}>
                      {interview.status === 'completed' ? '✓ Complete' : '⏳ In Progress'}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
