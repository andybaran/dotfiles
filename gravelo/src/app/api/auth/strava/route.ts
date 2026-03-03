import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  getStravaAuthUrl,
  exchangeStravaCode,
  getStravaAthlete,
  fetchRecentCyclingActivities,
  normalizeStravaActivity,
} from '@/lib/integrations/strava'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const interviewId = searchParams.get('interviewId')
  const code = searchParams.get('code')
  const state = searchParams.get('state')

  // Step 1: Redirect to Strava auth
  if (!code) {
    const customerId = interviewId
      ? (await prisma.interview.findUnique({ where: { id: interviewId }, select: { customerId: true } }))?.customerId
      : null

    if (!customerId) {
      return NextResponse.json({ error: 'Invalid interview ID' }, { status: 400 })
    }

    const authUrl = getStravaAuthUrl(customerId)
    return NextResponse.redirect(authUrl)
  }

  // Step 2: Handle OAuth callback
  const customerId = state
  if (!customerId) {
    return new NextResponse(closePopupScript('No customer ID in state'), { headers: { 'Content-Type': 'text/html' } })
  }

  try {
    const tokens = await exchangeStravaCode(code)
    const athlete = await getStravaAthlete(tokens.access_token)

    // Save fitness account
    const account = await prisma.fitnessAccount.upsert({
      where: { customerId_platform: { customerId, platform: 'strava' } },
      update: {
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        expiresAt: new Date(tokens.expires_at * 1000),
        platformUserId: String(athlete.id),
        displayName: `${athlete.firstname} ${athlete.lastname}`,
      },
      create: {
        customerId,
        platform: 'strava',
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        expiresAt: new Date(tokens.expires_at * 1000),
        platformUserId: String(athlete.id),
        displayName: `${athlete.firstname} ${athlete.lastname}`,
      },
    })

    // Sync activities in background (non-blocking)
    syncStravaActivities(account.id, tokens.access_token)

    return new NextResponse(closePopupScript(null), { headers: { 'Content-Type': 'text/html' } })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'OAuth failed'
    return new NextResponse(closePopupScript(message), { headers: { 'Content-Type': 'text/html' } })
  }
}

async function syncStravaActivities(accountId: string, accessToken: string) {
  try {
    const activities = await fetchRecentCyclingActivities(accessToken)

    for (const activity of activities) {
      const normalized = normalizeStravaActivity(activity, accountId)
      await prisma.activity.upsert({
        where: { fitnessAccountId_platformId: { fitnessAccountId: accountId, platformId: normalized.platformId } },
        update: normalized,
        create: normalized,
      })
    }
  } catch (err) {
    console.error('Strava sync failed:', err)
  }
}

function closePopupScript(error: string | null): string {
  return `<!DOCTYPE html>
<html>
<head><title>Connecting...</title></head>
<body>
<script>
  if (window.opener) {
    window.opener.postMessage({ type: 'fitness-auth', platform: 'strava', success: ${error ? 'false' : 'true'}, error: ${error ? `'${error}'` : 'null'} }, '*');
    window.close();
  } else {
    document.body.innerHTML = '<p>${error ?? 'Connected! You can close this window.'}</p>';
  }
</script>
<p>${error ? `Error: ${error}` : 'Connecting your Strava account...'}</p>
</body>
</html>`
}
