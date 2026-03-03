import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  getTrainingPeaksAuthUrl,
  exchangeTrainingPeaksCode,
  getTPAthlete,
  fetchRecentTPCyclingWorkouts,
  normalizeTPWorkout,
} from '@/lib/integrations/trainingpeaks'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const interviewId = searchParams.get('interviewId')
  const code = searchParams.get('code')
  const state = searchParams.get('state')

  if (!code) {
    const customerId = interviewId
      ? (await prisma.interview.findUnique({ where: { id: interviewId }, select: { customerId: true } }))?.customerId
      : null

    if (!customerId) {
      return NextResponse.json({ error: 'Invalid interview ID' }, { status: 400 })
    }

    const authUrl = getTrainingPeaksAuthUrl(customerId)
    return NextResponse.redirect(authUrl)
  }

  const customerId = state
  if (!customerId) {
    return new NextResponse(closePopupScript('No customer ID'), { headers: { 'Content-Type': 'text/html' } })
  }

  try {
    const tokens = await exchangeTrainingPeaksCode(code)
    const athlete = await getTPAthlete(tokens.access_token)

    const expiresAt = new Date(Date.now() + tokens.expires_in * 1000)

    const account = await prisma.fitnessAccount.upsert({
      where: { customerId_platform: { customerId, platform: 'trainingpeaks' } },
      update: {
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        expiresAt,
        platformUserId: String(athlete.athleteId),
        displayName: `${athlete.firstName} ${athlete.lastName}`,
      },
      create: {
        customerId,
        platform: 'trainingpeaks',
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        expiresAt,
        platformUserId: String(athlete.athleteId),
        displayName: `${athlete.firstName} ${athlete.lastName}`,
      },
    })

    syncTPActivities(account.id, tokens.access_token, athlete.athleteId)

    return new NextResponse(closePopupScript(null), { headers: { 'Content-Type': 'text/html' } })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'OAuth failed'
    return new NextResponse(closePopupScript(message), { headers: { 'Content-Type': 'text/html' } })
  }
}

async function syncTPActivities(accountId: string, accessToken: string, athleteId: number) {
  try {
    const workouts = await fetchRecentTPCyclingWorkouts(accessToken, athleteId)

    for (const workout of workouts) {
      const normalized = normalizeTPWorkout(workout, accountId)
      await prisma.activity.upsert({
        where: { fitnessAccountId_platformId: { fitnessAccountId: accountId, platformId: normalized.platformId } },
        update: normalized,
        create: normalized,
      })
    }
  } catch (err) {
    console.error('TrainingPeaks sync failed:', err)
  }
}

function closePopupScript(error: string | null): string {
  return `<!DOCTYPE html><html><body>
<script>
  if (window.opener) {
    window.opener.postMessage({ type: 'fitness-auth', platform: 'trainingpeaks', success: ${!error}, error: ${error ? `'${error}'` : 'null'} }, '*');
    window.close();
  }
</script>
<p>${error ?? 'TrainingPeaks connected! You can close this window.'}</p></body></html>`
}
