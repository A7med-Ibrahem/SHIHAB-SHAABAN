import { MessageCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { buildWhatsAppUrl } from '@/config/whatsapp'

interface WhatsAppLinkProps {
  readonly label: string
  readonly message: string
  readonly variant?: 'cta' | 'text'
  readonly onNavigate?: () => void
  readonly className?: string
}

/** External WhatsApp link. Number comes from brand config; text from translations. */
export function WhatsAppLink({
  label,
  message,
  variant = 'cta',
  onNavigate,
  className = '',
}: WhatsAppLinkProps) {
  const { t } = useTranslation('public')

  const base =
    'inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors duration-150 motion-reduce:transition-none focus-visible:shadow-focus focus-visible:outline-none'
  const variants =
    variant === 'cta'
      ? 'min-h-10 border border-transparent bg-brand-primary px-4 text-label text-brand-text hover:bg-brand-primary-hover'
      : 'border border-transparent text-body-small text-brand-text-secondary hover:text-brand-text'

  return (
    <a
      href={buildWhatsAppUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label}. ${t('whatsapp.label')}. ${t('opensInNewTab')}.`}
      onClick={onNavigate}
      className={`${base} ${variants} ${className}`}
    >
      <MessageCircle aria-hidden="true" className="size-4 shrink-0" />
      <span className="min-w-0">{label}</span>
    </a>
  )
}
