import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

interface Params {
  params: { id: string }
}

export async function POST(request: Request, { params }: Params) {
  const body = await request.json()
  const { step, stepId, answers } = body

  const interview = await prisma.interview.findUnique({ where: { id: params.id } })
  if (!interview) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  // Save each answer key-value pair
  const upserts = Object.entries(answers as Record<string, unknown>).flatMap(([section, sectionData]) => {
    if (typeof sectionData === 'object' && sectionData !== null) {
      return Object.entries(sectionData as Record<string, unknown>).map(([key, value]) =>
        prisma.interviewAnswer.upsert({
          where: {
            interviewId_questionKey: {
              interviewId: params.id,
              questionKey: `${section}.${key}`,
            },
          },
          update: { answer: JSON.stringify(value), step },
          create: {
            interviewId: params.id,
            step,
            questionKey: `${section}.${key}`,
            answer: JSON.stringify(value),
          },
        }),
      )
    }
    return []
  })

  await Promise.all([
    ...upserts,
    prisma.interview.update({
      where: { id: params.id },
      data: { currentStep: step },
    }),
  ])

  // Update customer info if this is the first step
  if (stepId === 'customer-info' && answers.customerInfo) {
    const { firstName, lastName, email, phone } = answers.customerInfo as {
      firstName?: string
      lastName?: string
      email?: string
      phone?: string
    }

    await prisma.customer.update({
      where: { id: interview.customerId },
      data: {
        ...(firstName && { firstName }),
        ...(lastName && { lastName }),
        ...(email && { email }),
        ...(phone && { phone }),
      },
    })
  }

  return NextResponse.json({ success: true })
}
