import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  getWahooAuthUrl,
  exchangeWahooCode,
  getWahooUser,
  fetchRecentWahooCyclingWorkouts,
  normalizeWahooWorkout,
} from '@/lib/integrations/wahoo'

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

    const authUrl = getWahooAuthUrl(customerId)
    return NextResponse.redirect(authUrl)
  }

  const customerId = state
  if (!customerId) {
    return new NextResponse(closePopupScript('No customer ID'), { headers: { 'Content-Type': 'text/html' } })
  }

  try {
    const tokens = await exchangeWahooCode(code)
    const user = await getWahooUser(tokens.access_token)

    const expiresAt = new Date(Date.now() + tokens.expires_in * 1000)

    const account = await prisma.fitnessAccount.upsert({
      where: { customerId_platform: { customerId, platform: 'wahoo' } },
      update: {
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        expiresAt,
        platformUserId: String(user.id),
        displayName: `${user.first} ${user.last}`,
      },
      create: {
        customerId,
        platform: 'wahoo',
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        expiresAt,
        platformUserId: String(user.id),
        displayName: `${user.first} ${user.last}`,
      },
    })

    syncWahooActivities(account.id, tokens.access_token)

    return new NextResponse(closePopupScript(null), { headers: { 'Content-Type': 'text/html' } })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'OAuth failed'
    return new NextResponse(closePopupScript(message), { headers: { 'Content-Type': 'text/html' } })
  }
}

async function syncWahooActivities(accountId: string, accessToken: string) {
  try {
    const workouts = await fetchRecentWahooCyclingWorkouts(accessToken)

    for (const workout of workouts) {
      const normalized = normalizeWahooWorkout(workout, accountId)
      await prisma.activity.upsert({
        where: { fitnessAccountId_platformId: { fitnessAccountId: accountId, platformId: normalized.platformId } },
        update: normalized,
        create: normalized,
      })
    }
  } catch (err) {
    console.error('Wahoo sync failed:', err)
  }
}

function closePopupScript(error: string | null): string {
  return `<!DOCTYPE html><html><body>
<script>
  if (window.opener) {
    window.opener.postMessage({ type: 'fitness-auth', platform: 'wahoo', success: ${!error}, error: ${error ? `'${error}'` : 'null'} }, '*');
    window.close();
  }
</script>
<p>${error ?? 'Wahoo connected! You can close this window.'}</p></body></html>`
}
