import { createHmac } from 'node:crypto'
import { expect, test } from '@playwright/test'
import { apiBaseUrl, apiLoginClient, getAccessToken, loginAsCoach, recordCreatedMessageId } from './helpers'

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` }
}

function createClientToken(userId: string): string {
  const encode = (value: string) => Buffer.from(value).toString('base64url')
  const now = Math.floor(Date.now() / 1000)
  const header = encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const payload = encode(
    JSON.stringify({
      sub: userId,
      email: 'client-role-test@example.com',
      'http://schemas.microsoft.com/ws/2008/06/identity/claims/nameidentifier':
        userId,
      'http://schemas.microsoft.com/ws/2008/06/identity/claims/name': 'Client Role Test',
      'http://schemas.microsoft.com/ws/2008/06/identity/claims/role': 'Client',
      iss: 'ShihabShaaban.Api',
      aud: 'ShihabShaaban.Frontend',
      exp: now + 3600,
      jti: '22222222-2222-2222-2222-222222222222',
    }),
  )
  const unsigned = `${header}.${payload}`
  const signature = createHmac(
    'sha256',
    process.env.E2E_JWT_KEY ?? 'DEV_ONLY_CHANGE_ME_32_CHARS_MINIMUM_SECRET_KEY_2026',
  )
    .update(unsigned)
    .digest('base64url')
  return `${unsigned}.${signature}`
}

async function expectNoHorizontalOverflow(page: import('@playwright/test').Page) {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }))
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1)
}

test.describe('Task 17 real integration', () => {
  test('A/C: public contact submission appears in the coach inbox and status persists', async ({
    page,
  }) => {
    const marker = `e2e-${Date.now()}`
    await page.goto('/contact')
    await page.locator('#contact-fullName').fill('E2E Contact Tester')
    await page.locator('#contact-email').fill('e2e-contact@example.com')
    await page.locator('#contact-phone').fill('01000000000')
    await page.locator('#contact-subject').fill(marker)
    await page.locator('#contact-message').fill(
      'Automated browser test message for Task 17. Safe isolated development data.',
    )
    await page.locator('form button[type="submit"]').click()
    await expect(page.locator('[role="status"]').first()).toBeVisible()

    await loginAsCoach(page)
    const token = await getAccessToken(page)

    await expect
      .poll(async () => {
        const response = await page.request.get(
          `${apiBaseUrl}/api/v1/contact-messages?search=${marker}&page=1&pageSize=10`,
          { headers: authHeaders(token) },
        )
        const data = await response.json()
        return data.totalCount as number
      })
      .toBeGreaterThan(0)

    const searchResponse = await page.request.get(
      `${apiBaseUrl}/api/v1/contact-messages?search=${marker}&page=1&pageSize=10`,
      { headers: authHeaders(token) },
    )
    const found = await searchResponse.json()
    recordCreatedMessageId(found.items[0].id)

    await page.getByRole('link', { name: 'Contact Inbox', exact: true }).click()
    await expect(page).toHaveURL(/\/coach\/contact-messages$/)
    await expect(page.getByText(marker)).toBeVisible()
    await page.getByRole('button', { name: new RegExp(marker) }).click()
    await expect(page.getByRole('heading', { name: 'Message details' })).toBeVisible()

    await page.getByRole('button', { name: 'Mark as Read' }).click()
    await expect(page.getByText('Message status updated.')).toBeVisible()

    const detailResponse = await page.request.get(
      `${apiBaseUrl}/api/v1/contact-messages/${found.items[0].id}`,
      { headers: authHeaders(token) },
    )
    expect((await detailResponse.json()).status).toBe('Read')

    await page.reload()
    await page.getByRole('button', { name: new RegExp(marker) }).click()
    await expect(page.getByRole('button', { name: 'Mark as Read' })).toBeDisabled()
  })

  test('B: coach login redirects to the protected dashboard', async ({ page }) => {
    await loginAsCoach(page)
    await expect(page.getByText(/Welcome back/i)).toBeVisible()
    await expect(page.getByRole('link', { name: 'Contact Inbox', exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Dashboard', exact: true })).toBeVisible()
  })

  test('D: unauthenticated and client-role API access is denied', async ({ request }) => {
    const unauthenticated = await request.get(`${apiBaseUrl}/api/v1/contact-messages`)
    expect(unauthenticated.status()).toBe(401)

    // Use the real seeded client id: API rejects tokens whose subject is not an active DB user.
    const clientLogin = await apiLoginClient(request)
    const clientToken = createClientToken(clientLogin.user.id as string)
    const list = await request.get(`${apiBaseUrl}/api/v1/contact-messages`, {
      headers: authHeaders(clientToken),
    })
    expect(list.status()).toBe(403)

    const summary = await request.get(`${apiBaseUrl}/api/v1/contact-messages/summary`, {
      headers: authHeaders(clientToken),
    })
    expect(summary.status()).toBe(403)

    // The seeded development client's real access token must also be denied by authorization.
    const seededClientList = await request.get(`${apiBaseUrl}/api/v1/contact-messages`, {
      headers: authHeaders(clientLogin.accessToken as string),
    })
    expect(seededClientList.status()).toBe(403)

    const seededClientSummary = await request.get(`${apiBaseUrl}/api/v1/contact-messages/summary`, {
      headers: authHeaders(clientLogin.accessToken as string),
    })
    expect(seededClientSummary.status()).toBe(403)
  })

  test('E: expired access token refreshes once; invalid refresh logs out', async ({ page }) => {
    await loginAsCoach(page)
    await page.goto('/coach/contact-messages')

    const refreshToken = await page.evaluate(() => localStorage.getItem('ss_auth_refresh_token'))
    expect(refreshToken).toBeTruthy()

    // Force protected requests to carry an expired access token. The client must
    // refresh once through the real endpoint and retry with the new token.
    let forceExpiredToken = true
    let expiredRequestSeen = false
    await page.route('**/api/v1/contact-messages?**', async (route) => {
      const request = route.request()
      if (forceExpiredToken && request.headers()['authorization']?.startsWith('Bearer ')) {
        forceExpiredToken = false
        expiredRequestSeen = true
        await route.continue({
          headers: { ...request.headers(), authorization: 'Bearer expired.invalid.token' },
        })
        return
      }
      await route.continue()
    })

    await page.getByRole('button', { name: 'Refresh' }).click()
    await expect.poll(() => expiredRequestSeen).toBe(true)
    await expect(page.getByRole('heading', { name: 'Contact Inbox' }).first()).toBeVisible()
    await expect(page.getByText('Could not load messages. Please try again.')).toBeHidden()
    const newToken = await getAccessToken(page)
    expect(newToken).not.toBe('expired.invalid.token')

    // Now make the refresh fail: the next expired request must log the user out.
    await page.evaluate(() => localStorage.setItem('ss_auth_refresh_token', 'invalid-refresh-token'))
    forceExpiredToken = true
    await page.getByRole('button', { name: 'Refresh' }).click()
    await expect(page).toHaveURL(/\/login$/, { timeout: 20_000 })
  })

  test('E: logout revokes the session and returns to Login', async ({ page, request }) => {
    await loginAsCoach(page)
    const beforeLogout = await getAccessToken(page)
    expect(beforeLogout).toBeTruthy()
    const refreshToken = await page.evaluate(() => localStorage.getItem('ss_auth_refresh_token'))
    expect(refreshToken).toBeTruthy()

    await page.getByRole('button', { name: 'Coach account menu' }).click()
    await page.getByRole('menuitem', { name: 'Log out' }).click()
    await expect(page).toHaveURL(/\/login$/, { timeout: 20_000 })
    expect(await page.evaluate(() => localStorage.getItem('ss_auth_access_token'))).toBeNull()

    const revoked = await request.post(`${apiBaseUrl}/api/v1/auth/refresh`, {
      data: { refreshToken },
    })
    expect(revoked.status()).toBe(401)
  })

  test('F: English/RTL labels and responsive layouts work', async ({ page }) => {
    await loginAsCoach(page)
    await page.goto('/coach/contact-messages')

    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(page.getByRole('heading', { name: 'Contact Inbox' }).first()).toBeVisible()

    await page.evaluate(() => localStorage.setItem('shihab-language', 'ar'))
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.getByRole('link', { name: 'صندوق الرسائل', exact: true })).toBeVisible()

    await page.evaluate(() => localStorage.setItem('shihab-language', 'en'))
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')

    for (const width of [390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      await expectNoHorizontalOverflow(page)
      if (width === 390) {
        await expect(page.getByRole('button', { name: 'Open coach navigation' })).toBeVisible()
      }
      if (width === 1440) {
        await expect(page.locator('aside').first()).toBeVisible()
      }
    }
  })
})
