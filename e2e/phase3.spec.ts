import { randomBytes } from 'node:crypto'
import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import {
  apiBaseUrl, apiLogin, apiLoginClient, clientEmail, clientPassword, loginAsCoach,
} from './helpers'

/**
 * Phase 3 (M3/M4/M5) + Starter Library (S1-S4) real local E2E checks.
 * Refuses to run unless E2E_API_BASE_URL points at localhost/127.0.0.1.
 * Creates only uniquely named QA records in the local Development database.
 */

function localGuard(): string {
  const value = (process.env.E2E_API_BASE_URL ?? '').trim()
  if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/i.test(value)) {
    throw new Error('Refusing to run Phase 3 E2E against a non-local API. Set E2E_API_BASE_URL=http://localhost:5180.')
  }
  return value.replace(/\/$/, '')
}

function auth(token: string) {
  return { Authorization: `Bearer ${token}` }
}

function suffix() {
  return randomBytes(4).toString('hex')
}

function iso(daysFromToday = 0): string {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() + daysFromToday)
  return d.toISOString().slice(0, 10)
}

async function loginCoachApi(request: APIRequestContext): Promise<{ token: string; id: string }> {
  const body = await apiLogin(request)
  return { token: body.accessToken as string, id: body.user.id as string }
}

async function loginClientApi(request: APIRequestContext): Promise<{ token: string; id: string }> {
  const body = await apiLoginClient(request)
  return { token: body.accessToken as string, id: body.user.id as string }
}

async function uiLoginAsClient(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/login')
  await page.locator('#login-email').fill(email)
  await page.locator('#login-password').fill(password)
  await page.locator('form button[type="submit"]').click()
  await expect(page).toHaveURL(/\/client\/?$/, { timeout: 20_000 })
}

test.describe('Phase 3 workouts and starter library', () => {
  test('S2/S3/S4: starter pack preview, idempotent import, verified video links, shared exercise form', async ({ page }) => {
    localGuard()
    await loginAsCoach(page)
    await page.goto('/coach/workouts')

    await page.getByRole('button', { name: 'Starter library' }).click()
    const dialog = page.getByTestId('starter-library-dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText('Exercises in pack: 37')).toBeVisible()
    await expect(dialog.getByText('Templates in pack: 2')).toBeVisible()
    await expect(dialog.getByText('Verified video links: 37')).toBeVisible()
    await expect(dialog.getByText('Search links: 0')).toBeVisible()
    await expect(dialog.getByText(/Import is idempotent/)).toBeVisible()

    const modal = page.getByRole('dialog', { name: 'Starter library' })

    // First import: all pack items are either created or unchanged skips, never failed.
    await modal.getByRole('button', { name: 'Import', exact: true }).click()
    await expect(dialog.getByText('Import summary')).toBeVisible({ timeout: 90_000 })
    await expect(dialog.getByText(/Failed:/)).toHaveCount(0)
    await expect(dialog.getByText('Skipped: 37').or(dialog.getByText('Created: 37'))).toBeVisible()
    await expect(dialog.getByText('Skipped: 2').or(dialog.getByText('Created: 2'))).toBeVisible()
    await modal.getByRole('button', { name: 'Close' }).last().click()
    await expect(dialog).toBeHidden()

    // Second import: idempotent (preview now sees the imported records, nothing overwritten).
    await page.getByRole('button', { name: 'Starter library' }).click()
    await expect(dialog.getByText('Exercises already present: 37')).toBeVisible()
    await expect(dialog.getByText('Templates already present: 2')).toBeVisible()
    await modal.getByRole('button', { name: 'Import', exact: true }).click()
    await expect(dialog.getByText('Import summary')).toBeVisible({ timeout: 90_000 })
    await expect(dialog.getByText('Created: 0').first()).toBeVisible()
    await expect(dialog.getByText('Skipped: 37').first()).toBeVisible()
    await expect(dialog.getByText(/Failed:/)).toHaveCount(0)
    await modal.getByRole('button', { name: 'Close' }).last().click()

    // Library table shows the external verified YouTube link (no embedded iframe).
    await page.getByRole('tab', { name: 'Exercises' }).click()
    await page.getByRole('searchbox', { name: 'Search', exact: true }).fill('Barbell Bench Press')
    const row = page.getByRole('row', { name: /Barbell Bench Press/ })
    await expect(row).toBeVisible()
    const videoLink = row.getByRole('link', { name: /Watch video/ })
    await expect(videoLink).toHaveAttribute('href', 'https://www.youtube.com/watch?v=4Y2ZdHCOXok')
    await expect(videoLink).toHaveAttribute('target', '_blank')
    await expect(videoLink).toHaveAttribute('rel', 'noopener noreferrer')
    expect(await page.locator('iframe').count()).toBe(0)

    // Shared exercise form: unsafe URL rejected, valid URL saved and editable.
    const marker = `QA Video Exercise ${suffix()}`
    await page.getByRole('button', { name: 'Add exercise' }).click()
    await page.getByLabel('Exercise name').fill(marker)
    await page.getByLabel('Video URL').fill('javascript:alert(1)')
    await page.getByRole('button', { name: 'Save exercise' }).click()
    await expect(page.getByText('Video URL must start with http:// or https://.')).toBeVisible()
    await page.getByLabel('Video URL').fill('https://www.youtube.com/watch?v=4Y2ZdHCOXok')
    await page.getByRole('button', { name: 'Save exercise' }).click()
    await expect(page.getByText('Exercise saved.').last()).toBeVisible()

    await page.getByRole('searchbox', { name: 'Search', exact: true }).fill(marker)
    const qaRow = page.getByRole('row', { name: new RegExp(marker) })
    await expect(qaRow.getByRole('link', { name: /Watch video/ }))
      .toHaveAttribute('href', 'https://www.youtube.com/watch?v=4Y2ZdHCOXok')

    await qaRow.getByRole('button', { name: `Actions - ${marker}` }).click()
    await page.getByRole('menuitem', { name: 'Edit' }).click()
    await page.getByLabel('Video URL').fill('https://www.youtube.com/watch?v=8iPEnn-ltC8')
    await page.getByRole('button', { name: 'Save exercise' }).click()
    await expect(page.getByText('Exercise saved.').last()).toBeVisible()
    await expect(qaRow.getByRole('link', { name: /Watch video/ }))
      .toHaveAttribute('href', 'https://www.youtube.com/watch?v=8iPEnn-ltC8')

    // Archive + restore round trip leaves the exercise intact.
    await qaRow.getByRole('button', { name: `Actions - ${marker}` }).click()
    await page.getByRole('menuitem', { name: 'Archive' }).click()
    await page.getByRole('button', { name: 'Archive', exact: true }).click()
    await expect(qaRow).toBeHidden()
    await page.getByLabel('Show archived').check()
    await expect(qaRow).toBeVisible()
    await qaRow.getByRole('button', { name: `Actions - ${marker}` }).click()
    await page.getByRole('menuitem', { name: 'Restore' }).click()
    await page.getByRole('button', { name: 'Restore', exact: true }).click()
    await expect(page.getByText('Exercise status updated.').last()).toBeVisible()
  })

  test('S1/M3 builder inline exercise create, global video-link edit, template save and coach profile links', async ({
    page, request,
  }) => {
    localGuard()
    const coach = await loginCoachApi(request)
    const client = await loginClientApi(request)
    const marker = `QA Builder Exercise ${suffix()}`
    const templateName = `QA Template ${suffix()}`

    await loginAsCoach(page)
    await page.goto('/coach/workouts')
    await page.getByRole('button', { name: 'New template' }).first().click()

    await page.getByRole('textbox', { name: 'Name', exact: true }).fill(templateName)
    await page.getByLabel('Day name').fill('Day 1 - QA')
    await page.getByRole('button', { name: 'Choose from exercise library' }).click()
    const picker = page.getByRole('dialog')
    await expect(picker).toBeVisible()
    await picker.getByRole('button', { name: "Can't find it? Create exercise" }).click()

    const createDialog = page.getByRole('dialog', { name: 'Create exercise' })
    await expect(createDialog).toBeVisible()
    await createDialog.getByLabel('Exercise name').fill(marker)
    await createDialog.getByLabel('Video URL').fill('javascript:alert(1)')
    await createDialog.getByRole('button', { name: 'Save exercise' }).click()
    await expect(createDialog.getByText('Video URL must start with http:// or https://.')).toBeVisible()
    await createDialog.getByLabel('Video URL').fill('https://www.youtube.com/watch?v=4Y2ZdHCOXok')
    await createDialog.getByRole('button', { name: 'Save exercise' }).click()
    await expect(page.getByText('Exercise created and added to this day.')).toBeVisible()

    await expect(page.getByText('Video link available')).toBeVisible()
    await expect(page.getByRole('link', { name: /Watch video/ })).toHaveAttribute(
      'href', 'https://www.youtube.com/watch?v=4Y2ZdHCOXok',
    )
    await page.getByLabel('Min reps').fill('8')
    await page.getByLabel('Max reps').fill('10')

    // Global-impact warning + server-side video URL validation (400 with field error).
    await page.getByRole('button', { name: 'Edit video link' }).click()
    const videoDialog = page.getByRole('dialog', { name: 'Edit video link' })
    await expect(videoDialog.getByRole('note').first()).toContainText(
      'This changes the link for every plan and template that uses this exercise',
    )
    await videoDialog.getByLabel('Video URL').fill('javascript:alert(1)')
    await videoDialog.getByRole('button', { name: 'Save video link' }).click()
    await expect(videoDialog.getByText('Video URL must start with http:// or https://.')).toBeVisible()
    await videoDialog.getByLabel('Video URL').fill('https://www.youtube.com/watch?v=8iPEnn-ltC8')
    await videoDialog.getByRole('button', { name: 'Save video link' }).click()
    await expect(page.getByText('Video link updated for this exercise.')).toBeVisible()
    await expect(page.getByRole('link', { name: /Watch video/ })).toHaveAttribute(
      'href', 'https://www.youtube.com/watch?v=8iPEnn-ltC8',
    )

    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(page).toHaveURL(/\/coach\/workouts\/?$/)
    await expect(page.getByText(templateName)).toBeVisible()

    // Assign the template to the dev client via API, then verify coach profile shows video links.
    const templates = await request.get(`${apiBaseUrl}/api/v1/coach/workout-templates?search=${encodeURIComponent(templateName)}`, {
      headers: auth(coach.token),
    })
    expect(templates.status()).toBe(200)
    const templateList = (await templates.json()) as { items: Array<{ id: string }> }
    expect(templateList.items.length).toBe(1)
    const assign = await request.post(`${apiBaseUrl}/api/v1/coach/clients/${client.id}/workout-plans`, {
      headers: auth(coach.token),
      data: {
        templateId: templateList.items[0].id,
        name: `QA Plan ${suffix()}`,
        description: 'QA E2E plan',
        startDate: iso(0),
        status: 'Active',
      },
    })
    expect(assign.status()).toBe(201)

    await page.goto(`/coach/clients/${client.id}`)
    await expect(page.getByRole('heading', { name: 'Workout', level: 2 })).toBeVisible()
    await expect(page.getByText(marker).first()).toBeVisible()
    await expect(page.getByRole('link', { name: /Watch video/ }).first()).toHaveAttribute(
      'href', 'https://www.youtube.com/watch?v=8iPEnn-ltC8',
    )
  })

  test('M4/M5 client start/log/complete/history, Arabic RTL, deep links and role guards', async ({
    page, request,
  }) => {
    const base = localGuard()
    const coach = await loginCoachApi(request)
    const client = await loginClientApi(request)
    const marker = `QA Client Day ${suffix()}`
    const exerciseName = `QA Client Exercise ${suffix()}`

    const ex = await request.post(`${base}/api/v1/coach/exercises`, {
      headers: auth(coach.token),
      data: {
        name: exerciseName,
        muscleGroup: 'Chest',
        equipment: null,
        instructions: null,
        videoUrl: 'https://www.youtube.com/watch?v=4Y2ZdHCOXok',
      },
    })
    expect(ex.status()).toBe(201)
    const exercise = (await ex.json()) as { id: string }

    const todayRes = await request.get(`${base}/api/v1/client/workout/today`, {
      headers: auth(client.token),
    })
    expect(todayRes.status()).toBe(200)
    const todayWeekday = ((await todayRes.json()) as { weekday: string }).weekday

    const plan = await request.post(`${base}/api/v1/coach/clients/${client.id}/workout-plans`, {
      headers: auth(coach.token),
      data: {
        name: `QA Client Plan ${suffix()}`,
        description: 'QA E2E client plan',
        startDate: iso(0),
        status: 'Active',
        days: [{
          order: 0,
          name: marker,
          weekday: todayWeekday,
          notes: null,
          exercises: [{
            order: 0,
            exerciseId: exercise.id,
            sets: 2,
            repsMin: 8,
            repsMax: 10,
            restSeconds: 60,
          }],
        }],
      },
    })
    expect(plan.status()).toBe(201)

    await uiLoginAsClient(page, clientEmail, clientPassword)

    // Deep link into the client workout page loads its lazy chunk and renders today's plan.
    await page.goto('/client/workout')
    await expect(page.locator('#main-content').getByRole('heading', { name: 'My Workout' })).toBeVisible()
    await expect(page.getByText(marker).first()).toBeVisible()
    await expect(page.getByRole('link', { name: /Watch exercise video/ }).first()).toHaveAttribute(
      'href', 'https://www.youtube.com/watch?v=4Y2ZdHCOXok',
    )

    await page.getByRole('button', { name: 'Start workout' }).click()
    await expect(page.getByRole('heading', { name: 'Log your sets' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Watch exercise video', exact: true })).toHaveAttribute(
      'href', 'https://www.youtube.com/watch?v=4Y2ZdHCOXok',
    )
    const set1 = page.locator('input[inputmode="numeric"]').first()
    await set1.fill('8')
    await expect(page.getByText(/Saved/).first()).toBeVisible({ timeout: 15_000 })
    await page.getByRole('button', { name: 'Complete session' }).click()
    await page.getByRole('dialog', { name: 'Complete this session?' })
      .getByRole('button', { name: 'Complete session' }).click()
    await expect(page.locator('#main-content').getByRole('heading', { name: 'My Workout' })).toBeVisible()

    await page.goto('/client/workout/history')
    await expect(page.locator('#main-content').getByRole('heading', { name: 'Workout History' })).toBeVisible()
    await expect(page.getByText(marker).first()).toBeVisible()

    // Language persistence + RTL on a lazy-loaded client page.
    // Wait for in-flight auth refresh to settle before reloading: refresh tokens
    // rotate on the server, so aborting a refresh mid-flight invalidates the token.
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => localStorage.setItem('shihab-language', 'ar'))
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    expect(await page.evaluate(() => localStorage.getItem('shihab-language'))).toBe('ar')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy()

    // Role guard: client cannot open the coach area.
    await page.waitForLoadState('networkidle')
    await page.goto('/coach/workouts')
    await expect(page).toHaveURL(/\/client\/?$/)

    // Coach deep link + Arabic RTL on a lazy-loaded coach page.
    // Client session is still active, so clear auth storage before showing /login again.
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => localStorage.setItem('shihab-language', 'en'))
    await page.evaluate(() => {
      localStorage.removeItem('ss_auth_access_token')
      localStorage.removeItem('ss_auth_refresh_token')
      localStorage.removeItem('ss_auth_user')
    })
    await loginAsCoach(page)
    await page.goto('/coach/workouts')
    await expect(page.getByRole('heading', { name: 'Workout Library & Templates' })).toBeVisible()
    await page.evaluate(() => localStorage.setItem('shihab-language', 'ar'))
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy()
  })

  test('M5 authorization matrix, video URL validation and client isolation', async ({ request }) => {
    const base = localGuard()
    const coach = await loginCoachApi(request)
    const client = await loginClientApi(request)

    const coachEndpoints = [
      { method: 'GET', path: '/api/v1/coach/workouts/summary' },
      { method: 'GET', path: '/api/v1/coach/exercises' },
      { method: 'POST', path: '/api/v1/coach/exercises', data: { name: 'Matrix ' + suffix(), muscleGroup: 'Other' } },
      { method: 'GET', path: '/api/v1/coach/workout-templates' },
      { method: 'GET', path: `/api/v1/coach/clients/${client.id}/workout-plans` },
      { method: 'GET', path: `/api/v1/coach/clients/${client.id}/workout-sessions` },
      { method: 'GET', path: `/api/v1/coach/clients/${client.id}/exercise-progress?exerciseName=Bench` },
    ]
    for (const ep of coachEndpoints) {
      const anon = await request.fetch(base + ep.path, { method: ep.method, data: ep.data })
      expect(anon.status(), `anon ${ep.method} ${ep.path}`).toBe(401)
      const asClient = await request.fetch(base + ep.path, {
        method: ep.method, data: ep.data, headers: auth(client.token),
      })
      expect(asClient.status(), `client->coach ${ep.method} ${ep.path}`).toBe(403)
    }

    const clientEndpoints = ['/api/v1/client/workout/plan', '/api/v1/client/workout/today', '/api/v1/client/workout/history', '/api/v1/client/workout/progress']
    for (const path of clientEndpoints) {
      expect((await request.get(base + path)).status(), `anon ${path}`).toBe(401)
      expect((await request.get(base + path, { headers: auth(coach.token) })).status(), `coach->client ${path}`).toBe(403)
    }

    // Unsafe video URL is rejected by the API with a field-level error.
    const badVideo = await request.post(base + '/api/v1/coach/exercises', {
      headers: auth(coach.token),
      data: { name: `QA Unsafe ${suffix()}`, muscleGroup: 'Other', videoUrl: 'javascript:alert(1)' },
    })
    expect(badVideo.status()).toBe(400)
    expect(JSON.stringify(await badVideo.json())).toContain('videoUrl')

    // Client cannot read another client's plan or mutate logs.
    const plans = await request.get(base + `/api/v1/coach/clients/${client.id}/workout-plans`, {
      headers: auth(coach.token),
    })
    expect(plans.status()).toBe(200)
    const planList = (await plans.json()) as { items: Array<{ id: string }> }
    if (planList.items.length > 0) {
      const asClient = await request.get(base + `/api/v1/coach/workout-plans/${planList.items[0].id}`, {
        headers: auth(client.token),
      })
      expect(asClient.status()).toBe(403)
    }
    const clientStart = await request.post(base + '/api/v1/client/workout/sessions', {
      headers: auth(client.token),
      data: { dayId: '00000000-0000-0000-0000-000000000000', sessionDate: iso(0) },
    })
    expect([400, 404]).toContain(clientStart.status())
  })
})
