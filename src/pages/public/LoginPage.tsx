import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useDocumentMetadata } from '@/hooks/useDocumentMetadata'
import { useAuth } from '@/features/auth/useAuth'
import { routePaths } from '@/routes/routePaths'
import { Button } from '@/components/ui/button/Button'
import { cx } from '@/components/ui/shared/cx'

type LocationState = { from?: { pathname?: string } } | null

export function LoginPage() {
  const { t } = useTranslation(['pages', 'common'])
  useDocumentMetadata({
    title: t('pages:login.meta.title'),
    description: t('pages:login.meta.description'),
    noIndex: true,
  })
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as LocationState)?.from?.pathname

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})

  function validate(): boolean {
    const next: { email?: string; password?: string } = {}
    const emailTrimmed = email.trim()
    if (!emailTrimmed) next.email = t('pages:login.errors.required')
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) next.email = t('pages:login.errors.invalidEmail')
    if (!password) next.password = t('pages:login.errors.required')
    setFieldErrors(next)
    return Object.keys(next).length === 0
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (!validate()) return

    setSubmitting(true)
    try {
      const user = await login(email.trim(), password)
      const fallback = user.role === 'coach' ? routePaths.coach.root : routePaths.client.root
      const destination = from && from !== routePaths.public.login ? from : fallback
      navigate(destination, { replace: true })
    } catch (err) {
      const code = err instanceof Error ? err.message : 'LOGIN_FAILED'
      if (code === 'INVALID_CREDENTIALS') setError(t('pages:login.errors.invalidCredentials'))
      else if (code === 'RATE_LIMITED') setError(t('pages:login.errors.rateLimited'))
      else if (code === 'NETWORK_ERROR') setError(t('pages:login.errors.network'))
      else setError(t('pages:login.errors.generic'))
    } finally {
      setSubmitting(false)
    }
  }

  const inputBase =
    'h-11 w-full rounded-md border bg-brand-background-elevated px-3 text-body text-brand-text placeholder:text-brand-text-muted transition-colors duration-150 focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60'

  return (
    <main className="min-h-screen bg-brand-bg text-brand-text px-4 py-16 md:py-24 flex items-center">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="text-brand-primary text-sm font-semibold tracking-[0.2em] uppercase mb-3">
            {t('pages:login.eyebrow')}
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight mb-3">
            {t('pages:login.title')}
          </h1>
          <p className="text-brand-text-secondary text-base leading-relaxed">
            {t('pages:login.description')}
          </p>
        </div>

        <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 md:p-8 shadow-lg">
          <form onSubmit={onSubmit} className="space-y-5" noValidate>
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-brand-text mb-2">
                {t('pages:login.form.emailLabel')}
              </label>
              <div className="relative">
                <Mail className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-text-secondary" aria-hidden="true" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('pages:login.form.emailPlaceholder')}
                  className={cx(inputBase, 'ps-10', fieldErrors.email ? 'border-error' : 'border-brand-border hover:border-brand-border-strong')}
                  disabled={submitting}
                  required
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                />
              </div>
              {fieldErrors.email && <p id="login-email-error" className="mt-2 text-sm text-error-text">{fieldErrors.email}</p>}
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-brand-text mb-2">
                {t('pages:login.form.passwordLabel')}
              </label>
              <div className="relative">
                <Lock className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-text-secondary" aria-hidden="true" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('pages:login.form.passwordPlaceholder')}
                  className={cx(inputBase, 'ps-10 pe-11', fieldErrors.password ? 'border-error' : 'border-brand-border hover:border-brand-border-strong')}
                  disabled={submitting}
                  required
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-brand-text-secondary hover:text-brand-text transition-colors"
                  aria-label={showPassword ? t('pages:login.form.hidePassword') : t('pages:login.form.showPassword')}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && <p id="login-password-error" className="mt-2 text-sm text-error-text">{fieldErrors.password}</p>}
            </div>

            {error && (
              <div className="rounded-lg border border-error-border bg-error-background px-4 py-3 text-sm text-error-text" role="alert">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={submitting} loading={submitting}>
              {submitting ? t('pages:login.form.submitting') : t('pages:login.form.submit')}
            </Button>
          </form>

          <div className="mt-6 space-y-3 border-t border-brand-border pt-5">
            <p className="text-sm text-brand-text-secondary leading-relaxed">{t('pages:login.noAccount')}</p>
            <p className="text-xs text-brand-text-muted">{t('pages:login.securityNote')}</p>
          </div>
        </div>
      </div>
    </main>
  )
}
