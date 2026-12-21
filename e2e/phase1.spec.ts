import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

/**
 * Phase 1 QA integration checks.
 * This suite refuses to run unless E2E_API_BASE_URL points at localhost/127.0.0.1.
 * It creates only isolated development records with unique generated emails.
 */

type AuthResponse = {
  accessToken: string
  refreshToken?: string | null
  user: {
    id: string
    email: string
    role: string
    mustChangePassword: boolean
  }
}

type ClientFixture = {
  email: string
  initialPassword: string
  newPassword: string
  clientId: string
  coachToken: string
  staleRefreshToken: string
}

function requiredEnv(name: string, hint: string): string {
  const value = process.env[name]?.trim()
  if (!value) throw new Error(`Missing ${name}. ${hint}`)
  return value
}

function localApiBase(): string {
  const value = process.env.E2E_API_BASE_URL?.trim()
  if (!value) {
    throw new Error('Set E2E_API_BASE_URL=http://localhost:5180 before running Phase 1 E2E tests.')
  }
  if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/i.test(value)) {
    throw new Error('Refusing to run Phase 1 E2E against a non-local API. Use http://localhost:5180.')
  }
  return value.replace(/\/$/, '')
}

const coachEmail = process.env.E2E_COACH_EMAIL?.trim() || 'coach@shihab.local'
const createdIdsFile = fileURLToPath(new URL('./created-message-ids.txt', import.meta.url))

let shared: ClientFixture | null = null

function fixture(): ClientFixture {
  if (!shared) throw new Error('Shared QA client was not created by the all-field create test.')
  return shared
}

function coachPassword(): string {
  return requiredEnv('E2E_COACH_PASSWORD', 'Use the local development coach password.')
}

function newPassword(prefix: string): string {
  return `${prefix}-${randomBytes(6).toString('hex')}A!`
}

function authHeaders(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` }
}

async function getAccessToken(page: Page): Promise<string> {
  const token = await page.evaluate(() => localStorage.getItem('ss_auth_access_token'))
  expect(token).toBeTruthy()
  return token as string
}

function recordCreatedMessageId(id: string): void {
  fs.appendFileSync(createdIdsFile, `${id}\n`, 'utf8')
}

async function useEnglish(page: Page): Promise<void> {
  await page.addInitScript(() => {
    localStorage.setItem('shihab-language', 'en')
  })
}

async function loginUi(page: Page, email: string, password: string, expectedUrl: RegExp) {
  const responsePromise = page.waitForResponse(
    (response) => response.url().endsWith('/api/v1/auth/login') && response.request().method() === 'POST')
  await page.goto('/login')
  await page.locator('#login-email').fill(email)
  await page.locator('#login-password').fill(password)
  await page.locator('form button[type="submit"]').click()
  await expect(page).toHaveURL(expectedUrl, { timeout: 20_000 })
  const response = await responsePromise
  expect(response.status()).toBe(200)
  return (await response.json()) as AuthResponse
}

async function loginCoachUi(page: Page): Promise<string> {
  await loginUi(page, coachEmail, coachPassword(), /\/coach\/?$/)
  return getAccessToken(page)
}

async function apiLogin(request: APIRequestContext, email: string, password: string) {
  const response = await request.post(`${localApiBase()}/api/v1/auth/login`, {
    data: { email, password },
  })
  return {
    response,
    body: response.ok() ? (await response.json()) as AuthResponse : null,
  }
}

function createClientBody(suffix: string, temporaryPassword: string) {
  return {
    fullName: 'QA All Fields Client',
    email: `phase1-qa-${suffix}@example.test`,
    temporaryPassword,
    phoneNumber: '01000000000',
    dateOfBirth: '1998-05-12',
    gender: 'female',
    heightCm: 168.5,
    primaryGoal: 'FatLoss',
    goalDetails: 'Initial all-field goal details',
    experienceLevel: 'Beginner',
    trainingLocation: 'Gym',
    trainingDaysPerWeek: 3,
    healthNotes: 'No known injuries',
    whatsappNumber: '01000000001',
    emergencyContactName: 'Emergency Person',
    emergencyContactPhone: '01000000002',
    coachNotes: 'Private coach note from QA',
  }
}

const labels = {
  fullName: /^Full name/,
  email: /^Email address/,
  temporaryPassword: /^Temporary password/,
  currentPassword: /^Current password/,
  phoneNumber: /^Phone number/,
  dateOfBirth: /^Date of birth/,
  gender: /^Gender/,
  heightCm: /^Height \(cm\)/,
  primaryGoal: /^Primary goal/,
  goalDetails: /^Goal details/,
  experienceLevel: /^Experience level/,
  trainingLocation: /^Training location/,
  trainingDaysPerWeek: /^Training days per week/,
  healthNotes: /^Health notes/,
  whatsappNumber: /^WhatsApp number/,
  emergencyContactName: /^Emergency contact name/,
  emergencyContactPhone: /^Emergency contact phone/,
  coachNotes: /^Coach notes/,
}

function expectAllFieldCreatePayload(payload: Record<string, unknown>) {
  expect(payload).toMatchObject({
    fullName: 'QA All Fields Client',
    phoneNumber: '01000000000',
    dateOfBirth: '1998-05-12',
    gender: 'female',
    heightCm: 168.5,
    primaryGoal: 'FatLoss',
    goalDetails: 'Initial all-field goal details',
    experienceLevel: 'Beginner',
    trainingLocation: 'Gym',
    trainingDaysPerWeek: 3,
    healthNotes: 'No known injuries',
    whatsappNumber: '01000000001',
    emergencyContactName: 'Emergency Person',
    emergencyContactPhone: '01000000002',
    coachNotes: 'Private coach note from QA',
  })
  expect(Object.values(payload)).not.toContain('')
}

function expectClientProfile(profile: Record<string, unknown>) {
  expect(profile).toMatchObject({
    fullName: 'QA All Fields Client',
    phoneNumber: '01000000000',
    dateOfBirth: '1998-05-12',
    gender: 'female',
    heightCm: 168.5,
    primaryGoal: 'FatLoss',
    goalDetails: 'Initial all-field goal details',
    experienceLevel: 'Beginner',
    trainingLocation: 'Gym',
    trainingDaysPerWeek: 3,
    healthNotes: 'No known injuries',
    whatsappNumber: '01000000001',
    emergencyContactName: 'Emergency Person',
    emergencyContactPhone: '01000000002',
  })
}

const edited = {
  fullName: 'QA Edited All Fields Client',
  phoneNumber: '01100000000',
  dateOfBirth: '1999-06-13',
  gender: 'male',
  heightCm: '172.25',
  primaryGoal: 'MuscleGain',
  goalDetails: 'Edited all-field goal details',
  experienceLevel: 'Intermediate',
  trainingLocation: 'Both',
  trainingDaysPerWeek: '4',
  healthNotes: 'Edited health notes',
  whatsappNumber: '01100000001',
  emergencyContactName: 'Edited Emergency Person',
  emergencyContactPhone: '01100000002',
}

function expectEditedPayload(payload: Record<string, unknown>) {
  expect(payload).toMatchObject({
    fullName: edited.fullName,
    phoneNumber: edited.phoneNumber,
    dateOfBirth: edited.dateOfBirth,
    gender: edited.gender,
    heightCm: 172.25,
    primaryGoal: edited.primaryGoal,
    goalDetails: edited.goalDetails,
    experienceLevel: edited.experienceLevel,
    trainingLocation: edited.trainingLocation,
    trainingDaysPerWeek: 4,
    healthNotes: edited.healthNotes,
    whatsappNumber: edited.whatsappNumber,
    emergencyContactName: edited.emergencyContactName,
    emergencyContactPhone: edited.emergencyContactPhone,
  })
  expect(Object.values(payload)).not.toContain('')
}

test.describe.serial('Phase 1 client foundation — QA fixes', () => {
  test('QA 1: all-field client create sends real JSON and persists', async ({ page, request }) => {
    const base = localApiBase()
    await useEnglish(page)

    const suffix = Date.now().toString(36)
    const initialPassword = newPassword('Initial')
    const body = createClientBody(suffix, initialPassword)
    const coachToken = await loginCoachUi(page)

    await page.goto('/coach/clients')
    const createResponsePromise = page.waitForResponse(
      (response) => response.url().endsWith('/api/v1/coach/clients') && response.request().method() === 'POST')
    await page.getByRole('button', { name: 'Add New Client' }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByLabel(labels.fullName).fill(body.fullName)
    await dialog.getByLabel(labels.email).fill(body.email)
    await dialog.getByLabel(labels.temporaryPassword).fill(initialPassword)
    await dialog.getByLabel(labels.phoneNumber).fill(body.phoneNumber)
    await dialog.getByLabel(labels.dateOfBirth).fill(body.dateOfBirth)
    await dialog.getByLabel(labels.gender).selectOption(body.gender)
    await dialog.getByLabel(labels.heightCm).fill(String(body.heightCm))
    await dialog.getByLabel(labels.primaryGoal).selectOption(body.primaryGoal)
    await dialog.getByLabel(labels.goalDetails).fill(body.goalDetails)
    await dialog.getByLabel(labels.experienceLevel).selectOption(body.experienceLevel)
    await dialog.getByLabel(labels.trainingLocation).selectOption(body.trainingLocation)
    await dialog.getByLabel(labels.trainingDaysPerWeek).fill(String(body.trainingDaysPerWeek))
    await dialog.getByLabel(labels.healthNotes).fill(body.healthNotes)
    await dialog.getByLabel(labels.whatsappNumber).fill(body.whatsappNumber)
    await dialog.getByLabel(labels.emergencyContactName).fill(body.emergencyContactName)
    await dialog.getByLabel(labels.emergencyContactPhone).fill(body.emergencyContactPhone)
    await dialog.getByLabel(labels.coachNotes).fill(body.coachNotes)
    await dialog.getByRole('button', { name: 'Create client' }).click()

    const createResponse = await createResponsePromise
    expect(createResponse.status()).toBe(201)
    const payload = createResponse.request().postDataJSON() as Record<string, unknown>
    expectAllFieldCreatePayload(payload)
    const created = await createResponse.json() as { id: string; email: string }
    expect(created.email).toBe(body.email)

    const createdFixture: ClientFixture = {
      email: body.email,
      initialPassword,
      newPassword: newPassword('Changed'),
      clientId: created.id,
      coachToken,
      staleRefreshToken: '',
    }

    const getResponse = await request.get(`${base}/api/v1/coach/clients/${created.id}`, {
      headers: authHeaders(coachToken),
    })
    expect(getResponse.status()).toBe(200)
    const createdProfile = await getResponse.json() as Record<string, unknown>
    expectClientProfile(createdProfile)
    expect(createdProfile.coachNotes).toBe(body.coachNotes)

    // The coach-set temporary password starts the forced-change chain.
    const clientLogin = await apiLogin(request, body.email, initialPassword)
    expect(clientLogin.response.status()).toBe(200)
    expect(clientLogin.body?.user.mustChangePassword).toBe(true)
    createdFixture.staleRefreshToken = clientLogin.body?.refreshToken ?? ''
    expect(createdFixture.staleRefreshToken).toBeTruthy()

    shared = createdFixture
  })

  test('QA 2: forced change blocks protected routes but allows logout, then clears the flag', async ({ page, request }) => {
    const base = localApiBase()
    const data = fixture()
    await useEnglish(page)

    const firstLogin = await loginUi(page, data.email, data.initialPassword, /\/change-password\/?$/)
    expect(firstLogin.user.mustChangePassword).toBe(true)
    await expect(page.getByText('Your coach reset your password. Choose a new password to continue.')).toBeVisible()

    const token = await getAccessToken(page)

    // Prove /auth/me and /auth/refresh both expose mustChangePassword=true.
    // Use a separate API login for refresh so we don't rotate the browser session token.
    const apiSession = await apiLogin(request, data.email, data.initialPassword)
    expect(apiSession.response.status()).toBe(200)
    expect(apiSession.body?.user.mustChangePassword).toBe(true)
    const refresh = await request.post(`${base}/api/v1/auth/refresh`, {
      data: { refreshToken: apiSession.body?.refreshToken },
    })
    expect(refresh.status()).toBe(200)
    expect((await refresh.json() as AuthResponse).user.mustChangePassword).toBe(true)

    const me = await request.get(`${base}/api/v1/auth/me`, { headers: authHeaders(token) })
    expect(me.status()).toBe(200)
    expect((await me.json() as AuthResponse['user']).mustChangePassword).toBe(true)

    for (const protectedRoute of ['/client', '/client/profile', '/client/workout']) {
      await page.goto(protectedRoute)
      await expect(page).toHaveURL(/\/change-password\/?$/, { timeout: 20_000 })
    }

    // Logout is the one action still available from the forced page.
    const logoutButton = page.getByRole('button', { name: 'Log out', exact: true })
    await expect(logoutButton).toBeVisible()
    await logoutButton.click()
    await expect(page).toHaveURL(/\/login\/?$/, { timeout: 20_000 })

    // Sign in again with the same temporary password and complete the forced change.
    await loginUi(page, data.email, data.initialPassword, /\/change-password\/?$/)
    await page.getByLabel(labels.currentPassword).fill(data.initialPassword)
    await page.getByLabel(/^New password/).fill(data.newPassword)
    await page.getByLabel(/^Confirm new password/).fill(data.newPassword)
    await page.getByRole('button', { name: 'Change password', exact: true }).click()
    await expect(page).toHaveURL(/\/client\/?$/, { timeout: 20_000 })

    const clearedToken = await getAccessToken(page)
    const clearedMe = await request.get(`${base}/api/v1/auth/me`, { headers: authHeaders(clearedToken) })
    expect(clearedMe.status()).toBe(200)
    expect((await clearedMe.json() as AuthResponse['user']).mustChangePassword).toBe(false)

    // A refresh token from the earlier login must have been revoked by the change.
    const staleRefresh = await request.post(`${base}/api/v1/auth/refresh`, {
      data: { refreshToken: data.staleRefreshToken },
    })
    expect(staleRefresh.status()).toBe(401)
  })

  test('QA 3: all-field client edit persists after reload without leaking coach notes', async ({ page, request }) => {
    const base = localApiBase()
    const data = fixture()
    await useEnglish(page)

    await loginUi(page, data.email, data.newPassword, /\/client\/?$/)
    const token = await getAccessToken(page)
    await page.goto('/client/profile')
    await expect(page.getByLabel(labels.fullName)).toBeVisible()

    await page.getByLabel(labels.fullName).fill(edited.fullName)
    await page.getByLabel(labels.phoneNumber).fill(edited.phoneNumber)
    await page.getByLabel(labels.dateOfBirth).fill(edited.dateOfBirth)
    await page.getByLabel(labels.gender).selectOption(edited.gender)
    await page.getByLabel(labels.heightCm).fill(edited.heightCm)
    await page.getByLabel(labels.primaryGoal).selectOption(edited.primaryGoal)
    await page.getByLabel(labels.goalDetails).fill(edited.goalDetails)
    await page.getByLabel(labels.experienceLevel).selectOption(edited.experienceLevel)
    await page.getByLabel(labels.trainingLocation).selectOption(edited.trainingLocation)
    await page.getByLabel(labels.trainingDaysPerWeek).fill(edited.trainingDaysPerWeek)
    await page.getByLabel(labels.healthNotes).fill(edited.healthNotes)
    await page.getByLabel(labels.whatsappNumber).fill(edited.whatsappNumber)
    await page.getByLabel(labels.emergencyContactName).fill(edited.emergencyContactName)
    await page.getByLabel(labels.emergencyContactPhone).fill(edited.emergencyContactPhone)

    const putResponsePromise = page.waitForResponse(
      (response) => response.url().endsWith('/api/v1/client/profile') && response.request().method() === 'PUT')
    await page.getByRole('button', { name: 'Save profile' }).click()
    const putResponse = await putResponsePromise
    expect(putResponse.status()).toBe(200)
    expectEditedPayload(putResponse.request().postDataJSON() as Record<string, unknown>)
    await expect(page.getByText('Your profile details were updated.')).toBeVisible()

    const profileResponse = await request.get(`${base}/api/v1/client/profile`, {
      headers: authHeaders(token),
    })
    expect(profileResponse.status()).toBe(200)
    const profileText = await profileResponse.text()
    expect(profileText).not.toContain('coachNotes')
    expectEditedPayload(JSON.parse(profileText) as Record<string, unknown>)

    await page.reload()
    await expect(page.getByLabel(labels.fullName)).toHaveValue(edited.fullName)
    await expect(page.getByLabel(labels.phoneNumber)).toHaveValue(edited.phoneNumber)
    await expect(page.getByLabel(labels.dateOfBirth)).toHaveValue(edited.dateOfBirth)
    await expect(page.getByLabel(labels.gender)).toHaveValue(edited.gender)
    await expect(page.getByLabel(labels.heightCm)).toHaveValue(edited.heightCm)
    await expect(page.getByLabel(labels.primaryGoal)).toHaveValue(edited.primaryGoal)
    await expect(page.getByLabel(labels.goalDetails)).toHaveValue(edited.goalDetails)
    await expect(page.getByLabel(labels.experienceLevel)).toHaveValue(edited.experienceLevel)
    await expect(page.getByLabel(labels.trainingLocation)).toHaveValue(edited.trainingLocation)
    await expect(page.getByLabel(labels.trainingDaysPerWeek)).toHaveValue(edited.trainingDaysPerWeek)
    await expect(page.getByLabel(labels.healthNotes)).toHaveValue(edited.healthNotes)
    await expect(page.getByLabel(labels.whatsappNumber)).toHaveValue(edited.whatsappNumber)
    await expect(page.getByLabel(labels.emergencyContactName)).toHaveValue(edited.emergencyContactName)
    await expect(page.getByLabel(labels.emergencyContactPhone)).toHaveValue(edited.emergencyContactPhone)
  })

  test('contact message prefill opens the client form without creating an account', async ({ page, request }) => {
    const base = localApiBase()
    await useEnglish(page)

    const suffix = Date.now().toString(36)
    const marker = `phase1-prefill-${suffix}`
    const email = `phase1-prefill-${suffix}@example.test`

    const submit = await request.post(`${base}/api/v1/contact-messages`, {
      data: {
        fullName: 'Inbox Prefill Person',
        email,
        phoneNumber: '01112223333',
        subject: marker,
        message: 'Phase 1 E2E prefill check. Safe isolated development data.',
      },
    })
    expect(submit.status()).toBe(201)
    recordCreatedMessageId((await submit.json() as { id: string }).id)

    const token = await loginCoachUi(page)
    await page.goto('/coach/contact-messages')
    await page.locator('input[type="search"]').fill(marker)

    const messageButton = page.getByRole('button', { name: new RegExp(marker) })
    await expect(messageButton).toBeVisible()
    await messageButton.click()
    await page.getByRole('button', { name: 'Create client from this message' }).click()

    await expect(page).toHaveURL(/\/coach\/clients\?/)
    await expect(page.getByText('Details were copied from a contact message. Review them before creating the account.')).toBeVisible()
    await expect(page.getByLabel(labels.fullName)).toHaveValue('Inbox Prefill Person')
    await expect(page.getByLabel(labels.email)).toHaveValue(email)
    await expect(page.getByLabel(labels.phoneNumber)).toHaveValue('01112223333')

    const list = await request.get(`${base}/api/v1/coach/clients?search=${encodeURIComponent(email)}`, {
      headers: authHeaders(token),
    })
    expect(list.status()).toBe(200)
    expect((await list.json() as { totalCount: number }).totalCount).toBe(0)
  })

  test.afterAll(async ({ request }) => {
    if (!shared) return
    await request.patch(`${localApiBase()}/api/v1/coach/clients/${shared.clientId}/status`, {
      headers: authHeaders(shared.coachToken),
      data: { isActive: false },
    })
  })
})
