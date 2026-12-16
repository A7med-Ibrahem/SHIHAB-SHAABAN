import type { ReactNode } from 'react'
import { WhatsAppLink } from './WhatsAppLink'
import { PageSectionHeading } from './PageSectionHeading'

interface PageCTAProps {
  readonly headingId: string
  readonly eyebrow: string
  readonly title: string
  readonly description: string
  readonly note?: string
  readonly whatsappLabel: string
  readonly whatsappMessage: string
  readonly secondary?: ReactNode
}

/** Shared final conversion block for public content pages. */
export function PageCTA({
  headingId,
  eyebrow,
  title,
  description,
  note,
  whatsappLabel,
  whatsappMessage,
  secondary,
}: PageCTAProps) {
  return (
    <section
      aria-labelledby={headingId}
      className="relative overflow-hidden rounded-card border border-brand-border-strong bg-brand-background-elevated px-6 py-12 sm:px-10 sm:py-16 lg:px-14"
    >
      <div aria-hidden="true" className="absolute inset-y-0 start-0 w-1 bg-brand-primary" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-20 -top-20 size-72 rounded-full bg-brand-primary-subtle blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 end-10 size-64 rounded-full border border-brand-border-subtle opacity-60"
      />

      <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-center lg:gap-14">
        <PageSectionHeading
          eyebrow={eyebrow}
          title={title}
          titleId={headingId}
          description={description}
        />

        <div className="flex flex-col items-start gap-4">
          <WhatsAppLink
            label={whatsappLabel}
            message={whatsappMessage}
            className="min-h-12 w-full px-6 text-body-small sm:w-auto"
          />
          {note && <p className="text-caption text-brand-text-muted">{note}</p>}
          {secondary}
        </div>
      </div>
    </section>
  )
}
