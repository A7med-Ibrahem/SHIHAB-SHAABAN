import { useMemo, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { MessageCircle, Send } from 'lucide-react'
import { useDocumentMetadata } from '@/hooks/useDocumentMetadata'
import { Button } from '@/components/ui/button/Button'
import { brand } from '@/config/brand'
import { buildWhatsAppUrl } from '@/config/whatsapp'
import { apiRequest, ApiError } from '@/lib/api/client'
import { cx } from '@/components/ui/shared/cx'

type FormState = {
  fullName: string
  email: string
  phoneNumber: string
  subject: string
  message: string
}

const initial: FormState = { fullName: '', email: '', phoneNumber: '', subject: '', message: '' }

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function isValidPhone(value: string) {
  return /^[+()\-\s\d]{7,30}$/.test(value)
}

export function ContactPage() {
  const { t } = useTranslation(['pages', 'public'])
  useDocumentMetadata({ title: t('pages:contact.meta.title'), description: t('pages:contact.meta.description') })
  const [form, setForm] = useState<FormState>(initial)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const whatsappUrl = buildWhatsAppUrl(t('public:whatsapp.contactMessage'))

  const contactMethods = useMemo(() => {
    const items: Array<{ key: string; label: string; value: string; href?: string; icon: typeof MessageCircle; external?: boolean }> = [
      {
        key: 'whatsapp',
        label: t('pages:contact.info.whatsapp'),
        value: brand.whatsappNumber,
        href: whatsappUrl,
        icon: MessageCircle,
        external: true,
      },
    ]
    // Email/Instagram/Facebook/location are shown only when real configured values exist.
    // No fake contact details are invented.
    return items
  }, [t, whatsappUrl])

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
    if (status === 'error') {
      setStatus('idle')
      setErrorMessage(null)
    }
  }

  function validate(): boolean {
    const next: Partial<Record<keyof FormState, string>> = {}
    const fullName = form.fullName.trim()
    const email = form.email.trim()
    const subject = form.subject.trim()
    const message = form.message.trim()
    const phone = form.phoneNumber.trim()

    if (!fullName) next.fullName = t('pages:contact.validation.fullNameRequired')
    else if (fullName.length < 2 || fullName.length > 200) next.fullName = t('pages:contact.validation.fullNameLength')

    if (!email) next.email = t('pages:contact.validation.emailRequired')
    else if (!isValidEmail(email)) next.email = t('pages:contact.validation.emailInvalid')

    if (phone && !isValidPhone(phone)) next.phoneNumber = t('pages:contact.validation.phoneInvalid')

    if (!subject) next.subject = t('pages:contact.validation.subjectRequired')
    else if (subject.length < 3 || subject.length > 200) next.subject = t('pages:contact.validation.subjectLength')

    if (!message) next.message = t('pages:contact.validation.messageRequired')
    else if (message.length < 10 || message.length > 4000) next.message = t('pages:contact.validation.messageLength')

    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setStatus('idle')
    setErrorMessage(null)
    if (!validate() || submitting) return

    setSubmitting(true)
    try {
      await apiRequest('/api/v1/contact-messages', {
        method: 'POST',
        body: {
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phoneNumber: form.phoneNumber.trim() || null,
          subject: form.subject.trim(),
          message: form.message.trim(),
        },
      })
      setStatus('success')
      setForm(initial)
      setErrors({})
    } catch (err) {
      setStatus('error')
      if (err instanceof ApiError && err.status === 429) setErrorMessage(t('pages:contact.errors.rateLimited'))
      else if (err instanceof ApiError && err.status === 0) setErrorMessage(t('pages:contact.errors.network'))
      else if (err instanceof ApiError && err.status === 400) {
        // Prefer field-level details when available.
        const payloadErrors = err.payload?.errors
        if (payloadErrors) {
          const mapped: Partial<Record<keyof FormState, string>> = {}
          for (const [k, v] of Object.entries(payloadErrors)) {
            const key = k.charAt(0).toLowerCase() + k.slice(1) as keyof FormState
            if (key in initial && v?.[0]) mapped[key] = v[0]
          }
          if (Object.keys(mapped).length > 0) setErrors(mapped)
        }
        setErrorMessage(t('pages:contact.errors.generic'))
      } else {
        setErrorMessage(t('pages:contact.errors.generic'))
      }
    } finally {
      setSubmitting(false)
    }
  }

  const inputBase =
    'w-full rounded-md border bg-brand-background-elevated px-3 text-body text-brand-text placeholder:text-brand-text-muted transition-colors duration-150 focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60'
  const labelClass = 'block text-sm font-medium text-brand-text mb-2'

  return (
    <main className="bg-brand-bg text-brand-text">
      <section className="border-b border-brand-border bg-brand-background-elevated/40 py-16 md:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-brand-primary text-sm font-semibold tracking-[0.2em] uppercase mb-4">
              {t('pages:contact.hero.eyebrow')}
            </p>
            <h1 className="font-display text-4xl md:text-6xl font-bold tracking-tight leading-[0.95] mb-6">
              {t('pages:contact.hero.title')}
            </h1>
            <p className="text-brand-text-secondary text-lg leading-relaxed max-w-2xl">
              {t('pages:contact.hero.description')}
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10">
            <div className="space-y-6">
              <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 md:p-8">
                <h2 className="font-display text-2xl font-bold mb-2">{t('pages:contact.info.title')}</h2>
                <p className="text-brand-text-secondary mb-6">{t('pages:contact.info.description')}</p>

                <div className="space-y-4">
                  {contactMethods.map((item) => {
                    const Icon = item.icon
                    const content = (
                      <>
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-primary/10 text-brand-primary border border-brand-primary/20">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm text-brand-text-secondary">{item.label}</p>
                          <p className="text-brand-text font-medium break-words">{item.value}</p>
                        </div>
                      </>
                    )

                    if (item.href) {
                      return (
                        <a
                          key={item.key}
                          href={item.href}
                          target={item.external ? '_blank' : undefined}
                          rel={item.external ? 'noopener noreferrer' : undefined}
                          className="flex items-center gap-4 rounded-xl border border-brand-border bg-brand-background-elevated/50 p-4 hover:border-brand-primary/40 transition-colors"
                        >
                          {content}
                        </a>
                      )
                    }

                    return (
                      <div key={item.key} className="flex items-center gap-4 rounded-xl border border-brand-border bg-brand-background-elevated/50 p-4">
                        {content}
                      </div>
                    )
                  })}
                </div>

                <div className="mt-6 pt-6 border-t border-brand-border">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-brand-primary hover:text-brand-primary-hover font-medium transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{t('pages:contact.info.whatsappCta')}</span>
                  </a>
                </div>
              </div>

              <div className="bg-brand-surface/60 border border-brand-border rounded-2xl p-6 md:p-8">
                <h2 className="font-display text-xl font-bold mb-2">{t('pages:contact.guidance.title')}</h2>
                <p className="text-brand-text-secondary mb-4">{t('pages:contact.guidance.description')}</p>
                <ul className="space-y-3 text-sm text-brand-text-secondary">
                  <li className="flex gap-3"><span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-brand-primary shrink-0" />{t('pages:contact.guidance.items.goal')}</li>
                  <li className="flex gap-3"><span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-brand-primary shrink-0" />{t('pages:contact.guidance.items.schedule')}</li>
                  <li className="flex gap-3"><span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-brand-primary shrink-0" />{t('pages:contact.guidance.items.context')}</li>
                </ul>
              </div>
            </div>

            <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 md:p-8">
              <h2 className="font-display text-2xl font-bold mb-2">{t('pages:contact.form.title')}</h2>
              <p className="text-brand-text-secondary mb-6">{t('pages:contact.form.description')}</p>

              {status === 'success' ? (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6" role="status" aria-live="polite">
                  <h3 className="text-lg font-semibold text-emerald-300 mb-2">{t('pages:contact.form.successTitle')}</h3>
                  <p className="text-brand-text-secondary mb-5">{t('pages:contact.form.successMessage')}</p>
                  <Button type="button" variant="secondary" onClick={() => { setStatus('idle'); setErrorMessage(null); }}>
                    {t('pages:contact.form.sendAnother')}
                  </Button>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="space-y-5" noValidate>
                  <div>
                    <label htmlFor="contact-fullName" className={labelClass}>{t('pages:contact.form.fullName')} <span className="text-brand-primary">*</span></label>
                    <input id="contact-fullName" name="fullName" value={form.fullName} onChange={(e) => setField('fullName', e.target.value)}
                      placeholder={t('pages:contact.form.fullNamePlaceholder')} autoComplete="name" required disabled={submitting}
                      className={cx(inputBase, 'h-11', errors.fullName ? 'border-error' : 'border-brand-border hover:border-brand-border-strong')}
                      aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? 'contact-fullName-error' : undefined} />
                    {errors.fullName && <p id="contact-fullName-error" className="mt-2 text-sm text-error-text">{errors.fullName}</p>}
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label htmlFor="contact-email" className={labelClass}>{t('pages:contact.form.email')} <span className="text-brand-primary">*</span></label>
                      <input id="contact-email" name="email" type="email" value={form.email} onChange={(e) => setField('email', e.target.value)}
                        placeholder={t('pages:contact.form.emailPlaceholder')} autoComplete="email" required disabled={submitting}
                        className={cx(inputBase, 'h-11', errors.email ? 'border-error' : 'border-brand-border hover:border-brand-border-strong')}
                        aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'contact-email-error' : undefined} />
                      {errors.email && <p id="contact-email-error" className="mt-2 text-sm text-error-text">{errors.email}</p>}
                    </div>
                    <div>
                      <label htmlFor="contact-phone" className={labelClass}>{t('pages:contact.form.phone')}</label>
                      <input id="contact-phone" name="phoneNumber" type="tel" value={form.phoneNumber} onChange={(e) => setField('phoneNumber', e.target.value)}
                        placeholder={t('pages:contact.form.phonePlaceholder')} autoComplete="tel" disabled={submitting}
                        className={cx(inputBase, 'h-11', errors.phoneNumber ? 'border-error' : 'border-brand-border hover:border-brand-border-strong')}
                        aria-invalid={Boolean(errors.phoneNumber)} aria-describedby={errors.phoneNumber ? 'contact-phone-error' : undefined} />
                      {errors.phoneNumber && <p id="contact-phone-error" className="mt-2 text-sm text-error-text">{errors.phoneNumber}</p>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className={labelClass}>{t('pages:contact.form.subject')} <span className="text-brand-primary">*</span></label>
                    <input id="contact-subject" name="subject" value={form.subject} onChange={(e) => setField('subject', e.target.value)}
                      placeholder={t('pages:contact.form.subjectPlaceholder')} required disabled={submitting}
                      className={cx(inputBase, 'h-11', errors.subject ? 'border-error' : 'border-brand-border hover:border-brand-border-strong')}
                      aria-invalid={Boolean(errors.subject)} aria-describedby={errors.subject ? 'contact-subject-error' : undefined} />
                    {errors.subject && <p id="contact-subject-error" className="mt-2 text-sm text-error-text">{errors.subject}</p>}
                  </div>

                  <div>
                    <label htmlFor="contact-message" className={labelClass}>{t('pages:contact.form.message')} <span className="text-brand-primary">*</span></label>
                    <textarea id="contact-message" name="message" value={form.message} onChange={(e) => setField('message', e.target.value)}
                      placeholder={t('pages:contact.form.messagePlaceholder')} required disabled={submitting} rows={6}
                      className={cx(inputBase, 'min-h-[140px] py-3 resize-y', errors.message ? 'border-error' : 'border-brand-border hover:border-brand-border-strong')}
                      aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'contact-message-error' : undefined} />
                    {errors.message && <p id="contact-message-error" className="mt-2 text-sm text-error-text">{errors.message}</p>}
                  </div>

                  {status === 'error' && errorMessage && (
                    <div className="rounded-lg border border-error-border bg-error-background px-4 py-3 text-sm text-error-text" role="alert">
                      {errorMessage}
                    </div>
                  )}

                  <Button type="submit" disabled={submitting} loading={submitting} leadingIcon={!submitting ? <Send className="h-4 w-4" /> : undefined}>
                    {submitting ? t('pages:contact.form.submitting') : t('pages:contact.form.submit')}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
