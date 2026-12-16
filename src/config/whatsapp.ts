import { brand } from './brand'

/**
 * WhatsApp deep links derived from the single configured number in brand.ts.
 * Message text is supplied by callers from translations, never hardcoded here.
 */
const numericNumber = brand.whatsappNumber.replace(/[^\d]/g, '')

export const whatsappBaseUrl = `https://wa.me/${numericNumber}`

/** Builds a WhatsApp URL, optionally pre-filled with a translated message. */
export function buildWhatsAppUrl(message?: string): string {
  if (!message) return whatsappBaseUrl
  return `${whatsappBaseUrl}?text=${encodeURIComponent(message)}`
}
