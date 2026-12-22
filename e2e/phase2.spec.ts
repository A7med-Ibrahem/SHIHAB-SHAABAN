import { randomBytes } from 'node:crypto'
import { expect, test, type APIRequestContext } from '@playwright/test'
import { apiBaseUrl, apiLogin, apiLoginClient, loginAsCoach } from './helpers'

/**
 * Phase 2 real integration checks.
 * Refuses to run unless E2E_API_BASE_URL points at localhost/127.0.0.1.
 * Creates only isolated development records with unique generated names.
 */

function localGuard(): string {
  const value = apiBaseUrl.trim()
  if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/i.test(value)) {
    throw new Error('Refusing to run Phase 2 E2E against a non-local API. Use http://localhost:5180.')
  }
  return value.replace(/\/$/, '')
}

function auth(token: string) {
  return { Authorization: 'Bearer ' + token }
}

async function loginCoachApi(request: APIRequestContext): Promise<string> {
  const body = await apiLogin(request)
  return body.accessToken as string
}

async function loginClientApi(request: APIRequestContext): Promise<{ token: string; id: string }> {
  const body = await apiLoginClient(request)
  return { token: body.accessToken as string, id: body.user.id as string }
}

function iso(d: Date): string {
  return d.toISOString().slice(0, 10)
}

test.describe('Phase 2 subscriptions and manual payments', () => {
  test('auth matrix + full subscription lifecycle + client isolation', async ({ request }) => {
    const base = localGuard()
    const suffix = randomBytes(4).toString('hex')
    const coachToken = await loginCoachApi(request)
    const client = await loginClientApi(request)

    // Isolate this run: cancel any previous QA subscription for the shared dev client.
    const existing = await request.get(base + `/api/v1/coach/clients/${client.id}/subscriptions`, {
      headers: auth(coachToken),
    })
    if (existing.ok()) {
      const rows = (await existing.json()) as Array<{ id: string; status: string }>
      for (const row of rows.filter(r => r.status === 'Active' || r.status === 'Paused')) {
        await request.patch(base + `/api/v1/coach/subscriptions/${row.id}/status`, {
          headers: auth(coachToken),
          data: { status: 'Cancelled' },
        })
      }
    }

    const coachEndpoints: Array<{ method: 'GET' | 'POST'; path: string; data?: unknown }> = [
      { method: 'GET', path: '/api/v1/coach/plans' },
      { method: 'POST', path: '/api/v1/coach/plans', data: { name: 'Matrix ' + suffix, description: null, defaultDurationDays: 30 } },
      { method: 'GET', path: '/api/v1/coach/subscriptions' },
      { method: 'GET', path: '/api/v1/coach/subscriptions/summary' },
      { method: 'GET', path: `/api/v1/coach/clients/${client.id}/subscriptions` },
      { method: 'GET', path: '/api/v1/coach/payments' },
      { method: 'GET', path: '/api/v1/coach/payments/export' },
    ]
    for (const ep of coachEndpoints) {
      const unauth = await request.fetch(base + ep.path, { method: ep.method, data: ep.data })
      expect(unauth.status(), `unauth ${ep.method} ${ep.path}`).toBe(401)
      const asClient = await request.fetch(base + ep.path, { method: ep.method, data: ep.data, headers: auth(client.token) })
      expect(asClient.status(), `client->coach ${ep.method} ${ep.path}`).toBe(403)
    }

    const clientPath = '/api/v1/client/subscription'
    const unauthClient = await request.get(base + clientPath)
    expect(unauthClient.status()).toBe(401)
    const coachOnClient = await request.get(base + clientPath, { headers: auth(coachToken) })
    expect(coachOnClient.status()).toBe(403)

    const health = await request.get(base + '/api/v1/health')
    expect(health.ok()).toBeTruthy()

    const planRes = await request.post(base + '/api/v1/coach/plans', {
      headers: auth(coachToken),
      data: { name: 'Phase2 Plan ' + suffix, description: 'QA plan', defaultDurationDays: 30 },
    })
    expect(planRes.status()).toBe(201)
    const plan = (await planRes.json()) as { id: string; name: string }
    expect(plan.id).toBeTruthy()
    expect(JSON.stringify(plan).toLowerCase()).not.toContain('price')

    const start = new Date()
    start.setUTCDate(start.getUTCDate() - 5)
    const end = new Date()
    end.setUTCDate(end.getUTCDate() + 25)
    const subRes = await request.post(base + `/api/v1/coach/clients/${client.id}/subscriptions`, {
      headers: auth(coachToken),
      data: {
        planId: plan.id,
        planName: null,
        startDate: iso(start),
        endDate: iso(end),
        priceEgp: 1000,
        notes: 'private coach note ' + suffix,
      },
    })
    expect(subRes.status()).toBe(201)
    const sub = (await subRes.json()) as { id: string; priceEgp: number }
    expect(sub.priceEgp).toBe(1000)

    const pay1 = await request.post(base + `/api/v1/coach/subscriptions/${sub.id}/payments`, {
      headers: auth(coachToken),
      data: { amountEgp: 250, paidOn: iso(new Date()), method: 'Cash', reference: 'partial-' + suffix, notes: 'private pay note' },
    })
    expect(pay1.status()).toBe(201)
    const partial = (await pay1.json()) as { id: string }

    const pay2 = await request.post(base + `/api/v1/coach/subscriptions/${sub.id}/payments`, {
      headers: auth(coachToken),
      data: { amountEgp: 750, paidOn: iso(new Date()), method: 'InstaPay', reference: 'full-' + suffix, notes: null },
    })
    expect(pay2.status()).toBe(201)
    const full = (await pay2.json()) as { id: string }

    const voidRes = await request.post(base + `/api/v1/coach/payments/${partial.id}/void`, {
      headers: auth(coachToken),
      data: { reason: 'QA void ' + suffix },
    })
    expect(voidRes.status()).toBe(200)
    expect(((await voidRes.json()) as { isVoided: boolean }).isVoided).toBe(true)

    const pause = await request.patch(base + `/api/v1/coach/subscriptions/${sub.id}/status`, {
      headers: auth(coachToken),
      data: { status: 'Paused' },
    })
    expect(pause.status()).toBe(200)
    const resume = await request.patch(base + `/api/v1/coach/subscriptions/${sub.id}/status`, {
      headers: auth(coachToken),
      data: { status: 'Active' },
    })
    expect(resume.status()).toBe(200)
    const resumed = (await resume.json()) as { endDate: string }
    expect(resumed.endDate >= iso(end)).toBeTruthy()

    const renew = await request.post(base + `/api/v1/coach/subscriptions/${sub.id}/renew`, {
      headers: auth(coachToken),
      data: { priceEgp: 1200, notes: 'renew ' + suffix },
    })
    expect(renew.status()).toBe(201)
    expect(((await renew.json()) as { priceEgp: number }).priceEgp).toBe(1200)

    const edit = await request.put(base + `/api/v1/coach/subscriptions/${sub.id}`, {
      headers: auth(coachToken),
      data: {
        planId: plan.id,
        planName: null,
        startDate: iso(start),
        endDate: iso(end),
        priceEgp: 1300,
        notes: 'edited ' + suffix,
        status: 'Active',
      },
    })
    expect(edit.status()).toBe(200)
    expect(((await edit.json()) as { priceEgp: number }).priceEgp).toBe(1300)

    const invalidEdit = await request.put(base + `/api/v1/coach/subscriptions/${sub.id}`, {
      headers: auth(coachToken),
      data: {
        planId: plan.id,
        planName: null,
        startDate: iso(end),
        endDate: iso(start),
        priceEgp: 1300,
        notes: null,
        status: 'Active',
      },
    })
    expect(invalidEdit.status()).toBe(400)

    const mineRes = await request.get(base + clientPath, { headers: auth(client.token) })
    expect(mineRes.status()).toBe(200)
    const mineText = await mineRes.text()
    expect(mineText).toContain(sub.id)
    expect(mineText).toContain(full.id)
    expect(mineText).not.toContain('private coach note')
    expect(mineText).not.toContain('private pay note')
    expect(mineText).not.toContain('QA void')
    expect(mineText).not.toContain('QA plan')
    expect(mineText).not.toContain('"notes"')
    expect(mineText).not.toContain('"isVoided"')
    expect(mineText).not.toContain('"voidReason"')

    const crossSub = await request.get(base + `/api/v1/coach/clients/${client.id}/subscriptions`, {
      headers: auth(client.token),
    })
    expect(crossSub.status()).toBe(403)
    const crossPay = await request.get(base + `/api/v1/coach/payments?search=${client.id}`, {
      headers: auth(client.token),
    })
    expect(crossPay.status()).toBe(403)
  })

  test('Arabic/RTL smoke: subscriptions, payments, client subscription', async ({ page }) => {
    localGuard()
    await page.addInitScript(() => {
      localStorage.setItem('shihab-language', 'ar')
    })
    await loginAsCoach(page)
    const token = await page.evaluate(() => localStorage.getItem('ss_auth_access_token')) as string
    expect(token).toBeTruthy()

    await page.goto('/coach/subscriptions')
    await expect(page.getByRole('heading', { name: 'الاشتراكات', level: 2 })).toBeVisible()
    expect(await page.locator('html').getAttribute('dir')).toBe('rtl')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy()

    await page.goto('/coach/payments')
    await expect(page.getByRole('heading', { name: 'المدفوعات', level: 2 })).toBeVisible()
    expect(await page.locator('html').getAttribute('dir')).toBe('rtl')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy()

    await page.goto('/client/subscription')
    await expect(page).toHaveURL(/\/coach\/?$/)
  })
})
