export type SubscriptionStatus = 'Active' | 'Paused' | 'Cancelled'
export type PaymentMethod = 'Cash' | 'InstaPay' | 'VodafoneCash' | 'BankTransfer' | 'Other'
export type EffectiveStatus = 'Active' | 'Paused' | 'Cancelled' | 'Expired'
export type PaymentStatus = 'Unpaid' | 'PartiallyPaid' | 'Paid' | 'NoPriceSet'

export interface SubscriptionPlan {
  id: string
  name: string
  description?: string | null
  defaultDurationDays?: number | null
  isActive: boolean
  createdAtUtc: string
  updatedAtUtc: string
}

export interface Payment {
  id: string
  subscriptionId: string
  clientUserId: string
  amountEgp: number
  paidOn: string
  method: PaymentMethod
  reference?: string | null
  notes?: string | null
  isVoided: boolean
  voidReason?: string | null
  voidedAtUtc?: string | null
  createdAtUtc: string
}

export interface Subscription {
  id: string
  clientUserId: string
  clientFullName: string
  clientEmail: string
  planId?: string | null
  planName: string
  startDate: string
  endDate: string
  priceEgp?: number | null
  status: SubscriptionStatus
  effectiveStatus: EffectiveStatus
  daysRemaining: number
  pausedOn?: string | null
  notes?: string | null
  paidTotal: number
  balanceDue?: number | null
  paymentStatus: PaymentStatus
  createdAtUtc: string
  updatedAtUtc: string
  payments: Payment[]
}

export interface PagedSubscriptions {
  items: Subscription[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface SubscriptionSummary {
  activeCount: number
  expiringWithin7DaysCount: number
  expiredCount: number
  unpaidOrPartialCount: number
  revenueThisMonthEgp: number
  revenueTotalEgp: number
}

export interface PaymentListItem {
  id: string
  subscriptionId: string
  clientUserId: string
  clientFullName: string
  clientEmail: string
  planName: string
  amountEgp: number
  paidOn: string
  method: PaymentMethod
  reference?: string | null
  notes?: string | null
  isVoided: boolean
  voidReason?: string | null
  voidedAtUtc?: string | null
  createdAtUtc: string
}

export interface PagedPayments {
  items: PaymentListItem[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  totalAmountEgp: number
}

export interface ClientPayment {
  id: string
  subscriptionId: string
  amountEgp: number
  paidOn: string
  method: PaymentMethod
  reference?: string | null
  createdAtUtc: string
}

export interface ClientSubscription {
  id: string
  planId?: string | null
  planName: string
  startDate: string
  endDate: string
  priceEgp?: number | null
  status: string
  effectiveStatus: EffectiveStatus
  daysRemaining: number
  paidTotal: number
  balanceDue?: number | null
  paymentStatus: PaymentStatus
  payments: ClientPayment[]
}

export interface ClientSubscriptionView {
  current: ClientSubscription | null
  history: ClientSubscription[]
}

export interface CreatePlanPayload { name: string; description?: string | null; defaultDurationDays?: number | null }
export interface UpdatePlanPayload { name: string; description?: string | null; defaultDurationDays?: number | null }
export interface CreateSubscriptionPayload { planId?: string | null; planName?: string | null; startDate?: string | null; endDate?: string | null; priceEgp?: number | null; notes?: string | null }
export interface UpdateSubscriptionPayload { planId?: string | null; planName?: string | null; startDate: string; endDate: string; priceEgp?: number | null; notes?: string | null; status: SubscriptionStatus }
export interface RenewSubscriptionPayload { priceEgp: number; notes?: string | null }
export interface CreatePaymentPayload { amountEgp: number; paidOn: string; method: PaymentMethod; reference?: string | null; notes?: string | null }
