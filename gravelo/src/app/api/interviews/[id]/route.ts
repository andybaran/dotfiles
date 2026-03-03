import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

interface Params {
  params: { id: string }
}

export async function GET(_: Request, { params }: Params) {
  const interview = await prisma.interview.findUnique({
    where: { id: params.id },
    include: {
      customer: true,
      answers: true,
      recommendations: { orderBy: { priority: 'desc' } },
      rideAnalysis: true,
      fitnessAccounts: {
        select: {
          platform: true,
          displayName: true,
          _count: { select: { activities: true } },
        },
        // @ts-expect-error - accessing relation through customer
        where: { customerId: undefined },
      },
    },
  })

  if (!interview) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  return NextResponse.json({ interview })
}

export async function PATCH(request: Request, { params }: Params) {
  const body = await request.json()
  const { status, notes, currentStep } = body

  const interview = await prisma.interview.update({
    where: { id: params.id },
    data: {
      ...(status && { status }),
      ...(notes !== undefined && { notes }),
      ...(currentStep !== undefined && { currentStep }),
      ...(status === 'completed' && { completedAt: new Date() }),
    },
  })

  return NextResponse.json({ interview })
}
