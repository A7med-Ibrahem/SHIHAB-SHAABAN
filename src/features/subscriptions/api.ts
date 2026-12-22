import { apiRequest } from '@/lib/api/client'
import { env } from '@/config/env'
import { getStoredAccessToken } from '@/features/auth/authStorage'
import type {
  ClientSubscriptionView,
  CreatePaymentPayload,
  CreatePlanPayload,
  CreateSubscriptionPayload,
  PagedPayments,
  PagedSubscriptions,
  Payment,
  RenewSubscriptionPayload,
  Subscription,
  SubscriptionPlan,
  SubscriptionSummary,
  UpdatePlanPayload,
  UpdateSubscriptionPayload,
} from './types'

function qs(params: Record<string, string | number | boolean | null | undefined>) {
  const sp = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue
    sp.set(k, String(v))
  }
  const s = sp.toString()
  return s ? `?${s}` : ''
}

export function listPlans(includeInactive = true) {
  return apiRequest<SubscriptionPlan[]>(`/api/v1/coach/plans${qs({ includeInactive })}`)
}
export function createPlan(payload: CreatePlanPayload) {
  return apiRequest<SubscriptionPlan>('/api/v1/coach/plans', { method: 'POST', body: payload })
}
export function updatePlan(id: string, payload: UpdatePlanPayload) {
  return apiRequest<SubscriptionPlan>(`/api/v1/coach/plans/${encodeURIComponent(id)}`, { method: 'PUT', body: payload })
}
export function setPlanActive(id: string, isActive: boolean) {
  return apiRequest<SubscriptionPlan>(`/api/v1/coach/plans/${encodeURIComponent(id)}/active`, { method: 'PATCH', body: { isActive } })
}

export function listClientSubscriptions(clientId: string) {
  return apiRequest<Subscription[]>(`/api/v1/coach/clients/${encodeURIComponent(clientId)}/subscriptions`)
}
export function createClientSubscription(clientId: string, payload: CreateSubscriptionPayload) {
  return apiRequest<Subscription>(`/api/v1/coach/clients/${encodeURIComponent(clientId)}/subscriptions`, { method: 'POST', body: payload })
}
export function listSubscriptions(params: { search?: string; effectiveStatus?: string; paymentStatus?: string; expiringWithinDays?: number; planId?: string; sort?: string; page?: number; pageSize?: number }) {
  return apiRequest<PagedSubscriptions>(`/api/v1/coach/subscriptions${qs(params)}`)
}
export function getSubscriptionsSummary() {
  return apiRequest<SubscriptionSummary>('/api/v1/coach/subscriptions/summary')
}
export function updateSubscription(id: string, payload: UpdateSubscriptionPayload) {
  return apiRequest<Subscription>(`/api/v1/coach/subscriptions/${encodeURIComponent(id)}`, { method: 'PUT', body: payload })
}
export function updateSubscriptionStatus(id: string, status: string) {
  return apiRequest<Subscription>(`/api/v1/coach/subscriptions/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status } })
}
export function renewSubscription(id: string, payload: RenewSubscriptionPayload) {
  return apiRequest<Subscription>(`/api/v1/coach/subscriptions/${encodeURIComponent(id)}/renew`, { method: 'POST', body: payload })
}

export function createPayment(subscriptionId: string, payload: CreatePaymentPayload) {
  return apiRequest<Payment>(`/api/v1/coach/subscriptions/${encodeURIComponent(subscriptionId)}/payments`, { method: 'POST', body: payload })
}
export function voidPayment(paymentId: string, reason: string) {
  return apiRequest<Payment>(`/api/v1/coach/payments/${encodeURIComponent(paymentId)}/void`, { method: 'POST', body: { reason } })
}
export function listPayments(params: { month?: string; method?: string; voided?: boolean; search?: string; page?: number; pageSize?: number }) {
  return apiRequest<PagedPayments>(`/api/v1/coach/payments${qs(params)}`)
}

export async function exportPaymentsCsv(params: { month?: string; method?: string; voided?: boolean; search?: string }) {
  const url = `${env.apiBaseUrl}/api/v1/coach/payments/export${qs(params)}`
  const token = getStoredAccessToken()
  const res = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
  if (!res.ok) throw new Error('Export failed')
  const blob = await res.blob()
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'payments.csv'
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(a.href)
}

export function getMySubscription() {
  return apiRequest<ClientSubscriptionView>('/api/v1/client/subscription')
}
