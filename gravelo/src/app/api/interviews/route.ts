import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const [interviews, total, completed, inProgress] = await Promise.all([
    prisma.interview.findMany({
      include: {
        customer: {
          select: { firstName: true, lastName: true, email: true },
        },
        _count: { select: { recommendations: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
    prisma.interview.count(),
    prisma.interview.count({ where: { status: 'completed' } }),
    prisma.interview.count({ where: { status: 'in_progress' } }),
  ])

  const oneWeekAgo = new Date()
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
  const thisWeek = await prisma.interview.count({
    where: { createdAt: { gte: oneWeekAgo } },
  })

  return NextResponse.json({
    interviews,
    stats: { total, completed, inProgress, thisWeek },
  })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { customerId } = body

  if (!customerId) {
    return NextResponse.json({ error: 'customerId is required' }, { status: 400 })
  }

  const interview = await prisma.interview.create({
    data: { customerId, status: 'in_progress' },
    include: { customer: true },
  })

  return NextResponse.json({ interview }, { status: 201 })
}
