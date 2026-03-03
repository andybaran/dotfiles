import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

interface Params {
  params: { id: string }
}

export async function GET(_: Request, { params }: Params) {
  const interview = await prisma.interview.findUnique({
    where: { id: params.id },
    select: { customerId: true },
  })

  if (!interview) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const accounts = await prisma.fitnessAccount.findMany({
    where: { customerId: interview.customerId },
    select: { platform: true, displayName: true },
  })

  const connected = Object.fromEntries(accounts.map(a => [a.platform, true]))

  return NextResponse.json({ connected, accounts })
}
