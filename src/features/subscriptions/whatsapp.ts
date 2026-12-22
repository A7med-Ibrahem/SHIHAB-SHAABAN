export function normalizeEgyptianWhatsAppNumber(raw: string | null | undefined): string | null {
  if (!raw) return null
  let digits = raw.replace(/[^0-9+]/g, '').trim()
  if (!digits) return null
  if (digits.startsWith('+')) digits = digits.slice(1)
  // 0020... -> 20...
  if (digits.startsWith('0020')) digits = digits.slice(2)
  // 20xxxxxxxxxx
  if (digits.startsWith('20')) {
    const rest = digits.slice(2)
    if (/^1[0125][0-9]{8}$/.test(rest)) return `20${rest}`
    if (/^[0-9]{9,10}$/.test(rest)) return `20${rest}`
    return digits
  }
  // 01xxxxxxxxx (local mobile)
  if (/^01[0125][0-9]{8}$/.test(digits)) return `20${digits.slice(1)}`
  // 1xxxxxxxxx (missing leading 0)
  if (/^1[0125][0-9]{8}$/.test(digits)) return `20${digits}`
  // fallback: return digits only if they look plausible
  return digits.length >= 10 ? digits : null
}

export function buildWaMeUrl(phone: string | null | undefined, message: string): string | null {
  const normalized = normalizeEgyptianWhatsAppNumber(phone)
  if (!normalized) return null
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`
}

export function buildPaymentReminderMessage(params: {
  clientName: string
  planName: string
  amountDue?: number | null
  currency?: string
  locale: 'ar' | 'en'
}): string {
  const amount = params.amountDue != null ? `${params.amountDue} ${params.currency ?? 'EGP'}` : ''
  if (params.locale === 'ar') {
    return amount
      ? `مرحبا ${params.clientName}، تذكير بسيط بخصوص اشتراك ${params.planName}. المتبقي ${amount}. لو محتاج اي مساعدة انا موجود.`
      : `مرحبا ${params.clientName}، تذكير بسيط بخصوص اشتراك ${params.planName}. لو محتاج اي مساعدة انا موجود.`
  }
  return amount
    ? `Hi ${params.clientName}, friendly reminder about your ${params.planName} subscription. Remaining balance: ${amount}. If you need any help, I'm here.`
    : `Hi ${params.clientName}, friendly reminder about your ${params.planName} subscription. If you need any help, I'm here.`
}

export function buildRenewalMessage(params: {
  clientName: string
  planName: string
  endDate?: string | null
  locale: 'ar' | 'en'
}): string {
  if (params.locale === 'ar') {
    return params.endDate
      ? `مرحبا ${params.clientName}، اشتراك ${params.planName} بينتهي بتاريخ ${params.endDate}. لو حابب نجدد الاشتراك ابعتلي وهنرتب التفاصيل.`
      : `مرحبا ${params.clientName}، حابب اتابع معاك بخصوص تجديد اشتراك ${params.planName}. لو حابب نجدد ابعتلي وهنرتب التفاصيل.`
  }
  return params.endDate
    ? `Hi ${params.clientName}, your ${params.planName} subscription ends on ${params.endDate}. If you'd like to renew, reply and we'll arrange the details.`
    : `Hi ${params.clientName}, just following up about renewing your ${params.planName} subscription. Reply if you'd like to renew and we'll arrange the details.`
}

export function buildReceiptMessage(params: {
  clientName: string
  planName: string
  amount: number
  paidOn: string
  currency?: string
  locale: 'ar' | 'en'
}): string {
  const amt = `${params.amount} ${params.currency ?? 'EGP'}`
  if (params.locale === 'ar') {
    return `مرحبا ${params.clientName}، تم تسجيل دفعة ${amt} لاشتراك ${params.planName} بتاريخ ${params.paidOn}. شكرا ليك.`
  }
  return `Hi ${params.clientName}, we recorded a payment of ${amt} for your ${params.planName} subscription on ${params.paidOn}. Thank you.`
}
