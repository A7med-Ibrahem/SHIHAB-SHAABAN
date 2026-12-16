import { useTranslation } from 'react-i18next'

interface PageSectionHeadingProps {
  readonly eyebrow: string
  readonly title: string
  readonly titleId: string
  readonly description?: string
  readonly align?: 'start' | 'center'
  readonly className?: string
}

/**
 * Shared editorial heading for public content pages. Avoids aggressive Latin
 * tracking on Arabic eyebrow text and keeps heading hierarchy consistent.
 */
export function PageSectionHeading({
  eyebrow,
  title,
  titleId,
  description,
  align = 'start',
  className = '',
}: PageSectionHeadingProps) {
  const { i18n } = useTranslation()
  const isRtl = i18n.dir() === 'rtl'
  const wrapperClass =
    align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-3xl text-start'
  const eyebrowRowClass = align === 'center' ? 'justify-center' : ''

  return (
    <div className={`${wrapperClass} ${className}`}>
      <div className={`flex items-center gap-3 ${eyebrowRowClass}`}>
        <span aria-hidden="true" className="h-px w-8 shrink-0 bg-brand-primary" />
        <p
          className={`text-overline font-bold uppercase text-brand-primary ${
            isRtl ? 'tracking-normal' : 'tracking-[0.16em]'
          }`}
        >
          {eyebrow}
        </p>
      </div>
      <h2 id={titleId} className="mt-4 break-words text-h3 text-brand-text sm:text-h2">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-body-large text-brand-text-secondary">{description}</p>
      )}
    </div>
  )
}
