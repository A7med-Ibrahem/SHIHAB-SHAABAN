import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react'
import { useDocumentMetadata } from '@/hooks/useDocumentMetadata'
import { changePassword } from '@/features/auth/api'
import { useAuth } from '@/features/auth/useAuth'
import { ApiError } from '@/lib/api/client'
import { routePaths } from '@/routes/routePaths'
import { Button } from '@/components/ui/button/Button'
import { useToast } from '@/components/ui'
import { cx } from '@/components/ui/shared/cx'

type LocationState = { from?: { pathname?: string } } | null
type FieldErrors = {
  currentPassword?: string
  newPassword?: string
  confirmPassword?: string
}

const inputBase =
  'h-11 w-full rounded-md border bg-brand-background-elevated px-3 text-body text-brand-text placeholder:text-brand-text-muted transition-colors duration-150 focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60'

export function ChangePasswordPage() {
  const { t } = useTranslation(['pages', 'common'])
  const { state, refreshSession, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as LocationState)?.from?.pathname

  useDocumentMetadata({
    title: t('pages:changePassword.meta.title'),
    description: t('pages:changePassword.meta.description'),
    noIndex: true,
  })

  const forced = state.status === 'authenticated' && state.user.mustChangePassword

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [show, setShow] = useState({ current: false, next: false, confirm: false })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  function validate(): boolean {
    const next: FieldErrors = {}
    if (!currentPassword) next.currentPassword = t('pages:changePassword.validation.required')
    if (!newPassword) next.newPassword = t('pages:changePassword.validation.required')
    else if (newPassword.length < 8) next.newPassword = t('pages:changePassword.validation.minLength')
    else if (newPassword.length > 128) next.newPassword = t('pages:changePassword.validation.maxLength')
    else if (newPassword === currentPassword) next.newPassword = t('pages:changePassword.validation.same')
    if (!confirmPassword) next.confirmPassword = t('pages:changePassword.validation.required')
    else if (newPassword !== confirmPassword) next.confirmPassword = t('pages:changePassword.validation.mismatch')
    setFieldErrors(next)
    return Object.keys(next).length === 0
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    if (!validate()) return

    setSubmitting(true)
    try {
      await changePassword({ currentPassword, newPassword })
      const refreshed = await refreshSession()
      if (!refreshed) {
        await logout()
        navigate(routePaths.public.login, { replace: true })
        return
      }

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      toast.notify({
        variant: 'success',
        title: t('pages:changePassword.success'),
        message: t('pages:changePassword.successMessage'),
      })

      const fallback = state.status === 'authenticated' && state.user.role === 'coach'
        ? routePaths.coach.root
        : routePaths.client.root
      navigate(from && from !== routePaths.public.changePassword ? from : fallback, { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) setError(t('pages:changePassword.errors.session'))
        else if (err.status === 429) setError(t('pages:changePassword.errors.rateLimited'))
        else if (err.status === 0) setError(t('pages:changePassword.errors.network'))
        else if (err.payload?.detail?.includes('Current password is incorrect')) {
          setFieldErrors((prev) => ({ ...prev, currentPassword: t('pages:changePassword.errors.invalidCurrent') }))
        } else if (err.payload?.detail?.includes('Choose a different password')) {
          setFieldErrors((prev) => ({ ...prev, newPassword: t('pages:changePassword.validation.same') }))
        } else setError(t('pages:changePassword.errors.generic'))
      } else {
        setError(t('pages:changePassword.errors.generic'))
      }
    } finally {
      setSubmitting(false)
    }
  }

  function renderField(
    id: string,
    label: string,
    placeholder: string,
    value: string,
    onChange: (value: string) => void,
    fieldError?: string,
    showKey?: 'current' | 'next' | 'confirm',
  ) {
    const visible = showKey ? show[showKey] : false
    return (
      <div>
        <label htmlFor={id} className="mb-2 block text-sm font-medium text-brand-text">
          {label}
        </label>
        <div className="relative">
          <Lock
            className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-brand-text-secondary"
            aria-hidden="true"
          />
          <input
            id={id}
            type={visible ? 'text' : 'password'}
            autoComplete={showKey === 'current' ? 'current-password' : 'new-password'}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder}
            disabled={submitting}
            className={cx(
              inputBase,
              'ps-10',
              showKey ? 'pe-11' : '',
              fieldError ? 'border-error' : 'border-brand-border hover:border-brand-border-strong',
            )}
            aria-invalid={Boolean(fieldError)}
            aria-describedby={fieldError ? `${id}-error` : undefined}
            required
          />
          {showKey && (
            <button
              type="button"
              onClick={() => setShow((prev) => ({ ...prev, [showKey]: !prev[showKey] }))}
              className="absolute end-3 top-1/2 -translate-y-1/2 text-brand-text-secondary transition-colors hover:text-brand-text"
              aria-label={visible ? t('pages:changePassword.form.hidePassword') : t('pages:changePassword.form.showPassword')}
            >
              {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          )}
        </div>
        {fieldError && (
          <p id={`${id}-error`} className="mt-2 text-sm text-error-text">
            {fieldError}
          </p>
        )}
      </div>
    )
  }

  return (
    <main className="flex min-h-screen items-center bg-brand-background px-4 py-16 text-brand-text md:py-24">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-brand-primary">
            {t('pages:changePassword.eyebrow')}
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
            {forced ? t('pages:changePassword.forcedTitle') : t('pages:changePassword.title')}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-brand-text-secondary">
            {forced ? t('pages:changePassword.forcedDescription') : t('pages:changePassword.description')}
          </p>
        </div>

        <div className="rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-lg md:p-8">
          {forced && (
            <div className="mb-6 flex gap-3 rounded-lg border border-warning-border bg-warning-background p-4 text-body-small text-warning-text">
              <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <p>{t('pages:changePassword.forcedNotice')}</p>
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-5" noValidate>
            {renderField(
              'change-current-password',
              t('pages:changePassword.form.currentPasswordLabel'),
              t('pages:changePassword.form.currentPasswordPlaceholder'),
              currentPassword,
              setCurrentPassword,
              fieldErrors.currentPassword,
              'current',
            )}
            {renderField(
              'change-new-password',
              t('pages:changePassword.form.newPasswordLabel'),
              t('pages:changePassword.form.newPasswordPlaceholder'),
              newPassword,
              setNewPassword,
              fieldErrors.newPassword,
              'next',
            )}
            {renderField(
              'change-confirm-password',
              t('pages:changePassword.form.confirmPasswordLabel'),
              t('pages:changePassword.form.confirmPasswordPlaceholder'),
              confirmPassword,
              setConfirmPassword,
              fieldErrors.confirmPassword,
              'confirm',
            )}

            {error && (
              <div className="rounded-lg border border-error-border bg-error-background px-4 py-3 text-sm text-error-text" role="alert">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" loading={submitting} disabled={submitting}>
              {submitting ? t('pages:changePassword.form.submitting') : t('pages:changePassword.form.submit')}
            </Button>
          </form>

          <div className="mt-6 space-y-3 border-t border-brand-border pt-5">
            <p className="text-sm leading-relaxed text-brand-text-secondary">
              {t('pages:changePassword.securityNote')}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              {!forced && (
                <Link
                  to={state.status === 'authenticated' && state.user.role === 'coach' ? routePaths.coach.root : routePaths.client.root}
                  className="inline-block text-sm font-medium text-brand-primary hover:underline"
                >
                  {t('pages:changePassword.backToDashboard')}
                </Link>
              )}
              {forced && (
                <Button type="button" variant="secondary" onClick={() => void logout()}>
                  {t('pages:changePassword.form.logout')}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
