import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, type APIRequestContext, type Page } from '@playwright/test'

function requiredEnv(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. Configure the DevelopmentAccounts secrets described in backend/README.md.`,
    )
  }
  return value
}

export const coachEmail = process.env.E2E_COACH_EMAIL ?? 'coach@shihab.local'
export const coachPassword = requiredEnv('E2E_COACH_PASSWORD')
export const clientEmail = process.env.E2E_CLIENT_EMAIL ?? 'client@shihab.local'
export const clientPassword = requiredEnv('E2E_CLIENT_PASSWORD')
export const apiBaseUrl =
  process.env.E2E_API_BASE_URL ?? process.env.VITE_API_BASE_URL ?? 'http://shihab-shaaban.flyasp.net'

const createdIdsFile = fileURLToPath(new URL('./created-message-ids.txt', import.meta.url))

export function recordCreatedMessageId(id: string): void {
  fs.appendFileSync(createdIdsFile, `${id}\n`, 'utf8')
}

export async function loginAsCoach(page: Page): Promise<void> {
  await page.goto('/login')
  await page.locator('#login-email').fill(coachEmail)
  await page.locator('#login-password').fill(coachPassword)
  await page.locator('form button[type="submit"]').click()
  await expect(page).toHaveURL(/\/coach\/?$/, { timeout: 20_000 })
}

export async function getAccessToken(page: Page): Promise<string> {
  const token = await page.evaluate(() => localStorage.getItem('ss_auth_access_token'))
  expect(token).toBeTruthy()
  return token as string
}

export async function apiLogin(request: APIRequestContext) {
  const response = await request.post(`${apiBaseUrl}/api/v1/auth/login`, {
    data: { email: coachEmail, password: coachPassword },
  })
  expect(response.status()).toBe(200)
  return response.json()
}

export async function apiLoginClient(request: APIRequestContext) {
  const response = await request.post(`${apiBaseUrl}/api/v1/auth/login`, {
    data: { email: clientEmail, password: clientPassword },
  })
  expect(response.status()).toBe(200)
  return response.json()
}
