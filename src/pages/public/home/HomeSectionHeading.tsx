interface HomeSectionHeadingProps {
  readonly eyebrow: string
  readonly title: string
  readonly titleId: string
  readonly description?: string
  readonly align?: 'start' | 'center'
}

/** Shared editorial heading pattern for homepage sections. */
export function HomeSectionHeading({
  eyebrow,
  title,
  titleId,
  description,
  align = 'start',
}: HomeSectionHeadingProps) {
  const wrapperClass = align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-3xl'

  return (
    <div className={wrapperClass}>
      <p className="text-overline font-bold uppercase tracking-[0.16em] text-brand-primary">
        {eyebrow}
      </p>
      <h2 id={titleId} className="mt-3 text-h3 text-brand-text sm:text-h2">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-body-large text-brand-text-secondary">{description}</p>
      )}
    </div>
  )
}
