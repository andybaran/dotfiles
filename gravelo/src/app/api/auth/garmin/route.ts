import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  getGarminAuthUrl,
  getGarminActivities,
  normalizeGarminActivity,
} from '@/lib/integrations/garmin'

/**
 * Garmin uses OAuth 1.0a which requires a two-step request token flow.
 * Production implementation requires crypto signing of requests.
 * This route shows the structure but the OAuth 1.0a signing must be
 * implemented using a library like 'oauth-1.0a'.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const interviewId = searchParams.get('interviewId')
  const oauthToken = searchParams.get('oauth_token')
  const oauthVerifier = searchParams.get('oauth_verifier')
  const customerId = searchParams.get('customerId')

  // Step 1: Get request token and redirect to Garmin
  if (!oauthToken && !oauthVerifier) {
    const resolvedCustomerId = interviewId
      ? (await prisma.interview.findUnique({ where: { id: interviewId }, select: { customerId: true } }))?.customerId
      : null

    if (!resolvedCustomerId) {
      return NextResponse.json({ error: 'Invalid interview ID' }, { status: 400 })
    }

    // In production: get request token via OAuth 1.0a, store in session,
    // then redirect to Garmin auth URL
    const authUrl = getGarminAuthUrl()
    return NextResponse.redirect(`${authUrl}&customerId=${resolvedCustomerId}`)
  }

  // Step 2: Handle OAuth callback with verifier
  if (!customerId) {
    return new NextResponse(closePopupScript('Missing customer ID'), { headers: { 'Content-Type': 'text/html' } })
  }

  try {
    // In production: exchange request token + verifier for access token
    // using OAuth 1.0a signing. This is simplified for illustration.
    const accessToken = 'placeholder-access-token'
    const accessTokenSecret = 'placeholder-token-secret'

    const account = await prisma.fitnessAccount.upsert({
      where: { customerId_platform: { customerId, platform: 'garmin' } },
      update: {
        accessToken,
        refreshToken: accessTokenSecret,
        displayName: 'Garmin User',
      },
      create: {
        customerId,
        platform: 'garmin',
        accessToken,
        refreshToken: accessTokenSecret,
        displayName: 'Garmin User',
      },
    })

    // Sync activities
    syncGarminActivities(account.id, accessToken, accessTokenSecret)

    return new NextResponse(closePopupScript(null), { headers: { 'Content-Type': 'text/html' } })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'OAuth failed'
    return new NextResponse(closePopupScript(message), { headers: { 'Content-Type': 'text/html' } })
  }
}

async function syncGarminActivities(accountId: string, accessToken: string, accessTokenSecret: string) {
  try {
    const activities = await getGarminActivities(accessToken, accessTokenSecret)

    for (const activity of activities) {
      const normalized = normalizeGarminActivity(activity, accountId)
      if (!normalized) continue

      await prisma.activity.upsert({
        where: { fitnessAccountId_platformId: { fitnessAccountId: accountId, platformId: normalized.platformId } },
        update: normalized,
        create: normalized,
      })
    }
  } catch (err) {
    console.error('Garmin sync failed:', err)
  }
}

function closePopupScript(error: string | null): string {
  return `<!DOCTYPE html><html><body>
<script>
  if (window.opener) {
    window.opener.postMessage({ type: 'fitness-auth', platform: 'garmin', success: ${!error}, error: ${error ? `'${error}'` : 'null'} }, '*');
    window.close();
  }
</script>
<p>${error ?? 'Garmin connected! You can close this window.'}</p></body></html>`
}
