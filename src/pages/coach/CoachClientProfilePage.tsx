import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Calendar, Copy, KeyRound, Mail, MessageCircle, Phone, Shield, UserCircle } from 'lucide-react'
import { Badge, Button, Card, CardContent, CardHeader, Dialog, EmptyState, Input, Select, Spinner, Textarea, useToast } from '@/components/ui'
import { buildWhatsAppUrl } from '@/config/whatsapp'
import { ApiError } from '@/lib/api/client'
import { apiFieldErrors } from '@/lib/api/fieldErrors'
import { getClient, resetClientPassword, updateClient, updateClientStatus } from '@/features/clients/api'
import {
  clientFormFromProfile,
  emptyClientForm,
  formToClientProfileFields,
  validateClientForm,
  type ClientFormErrors,
  type ClientFormState,
} from '@/features/clients/profileForm'
import type { ClientProfile, ResetClientPasswordResponse, UpdateClientPayload } from '@/features/clients/types'
import { routePaths } from '@/routes/routePaths'
import { ClientSubscriptionSection } from '@/features/subscriptions/ClientSubscriptionSection'
import { ClientWorkoutSection } from '@/features/workouts/ClientWorkoutSection'

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-xl border border-brand-border-subtle bg-brand-background-elevated/40 p-4">
      <h3 className="text-label font-semibold text-brand-text">{title}</h3>
      {children}
    </section>
  )
}

function ValueRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-brand-text-muted">{label}</dt>
      <dd className="mt-1 whitespace-pre-wrap break-words text-brand-text">{value}</dd>
    </div>
  )
}

function formatDate(value: string, locale: string): string {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' }).format(d)
}

function formatDateOnly(value: string | null | undefined, locale: string): string {
  if (!value) return ''
  const d = new Date(`${value}T00:00:00`)
  if (Number.isNaN(d.getTime())) return value
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' }).format(d)
}

export function CoachClientProfilePage() {
  const { clientId } = useParams<{ clientId: string }>()
  const { t, i18n } = useTranslation(['coach', 'common'])
  const toast = useToast()

  const [client, setClient] = useState<ClientProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<'not_found' | 'forbidden' | 'generic' | null>(null)

  const [editOpen, setEditOpen] = useState(false)
  const [form, setForm] = useState<ClientFormState>(emptyClientForm)
  const [formErrors, setFormErrors] = useState<ClientFormErrors>({})
  const [saving, setSaving] = useState(false)

  const [statusOpen, setStatusOpen] = useState(false)
  const [statusSaving, setStatusSaving] = useState(false)

  const [resetOpen, setResetOpen] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [resetResult, setResetResult] = useState<ResetClientPasswordResponse | null>(null)
  const [copied, setCopied] = useState(false)

  const load = useCallback(async (signal?: AbortSignal) => {
    if (!clientId) {
      setError('not_found')
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const data = await getClient(clientId, signal)
      if (signal?.aborted) return
      setClient(data)
    } catch (e) {
      if (signal?.aborted) return
      if (e instanceof ApiError && e.status === 404) setError('not_found')
      else if (e instanceof ApiError && e.status === 403) setError('forbidden')
      else setError('generic')
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [clientId])

  useEffect(() => {
    const controller = new AbortController()
    queueMicrotask(() => {
      void load(controller.signal)
    })
    return () => controller.abort()
  }, [load])

  function openEdit() {
    if (!client) return
    setForm(clientFormFromProfile(client))
    setFormErrors({})
    setEditOpen(true)
  }

  function update<K extends keyof ClientFormState>(key: K, value: ClientFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setFormErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  async function onSave(e: FormEvent) {
    e.preventDefault()
    if (!client || saving) return
    const nextErrors = validateClientForm(form, (key) => t(key), { requireEmail: true })
    setFormErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    try {
      const payload: UpdateClientPayload = {
        ...formToClientProfileFields(form),
        email: form.email.trim(),
        coachNotes: form.coachNotes.trim() || null,
      }
      const updated = await updateClient(client.id, payload)
      setClient(updated)
      setEditOpen(false)
      toast.notify({
        variant: 'success',
        title: t('coach:clients.updateSuccessTitle'),
        message: t('coach:clients.updateSuccessMessage'),
      })
    } catch (err) {
      if (err instanceof ApiError && (err.status === 400 || err.status === 409)) {
        const serverErrors = apiFieldErrors<keyof ClientFormErrors>(err.payload)
        if (Object.keys(serverErrors).length > 0) {
          setFormErrors((prev) => ({ ...prev, ...serverErrors }))
          return
        }
      }
      if (err instanceof ApiError && err.status === 409) {
        setFormErrors((prev) => ({ ...prev, email: t('coach:clients.validation.duplicateEmail') }))
      } else if (err instanceof ApiError && err.status === 404) {
        setError('not_found')
        setEditOpen(false)
      } else {
        toast.notify({
          variant: 'error',
          title: t('coach:clients.updateErrorTitle'),
          message: t('coach:clients.updateErrorMessage'),
        })
      }
    } finally {
      setSaving(false)
    }
  }

  async function onConfirmStatus() {
    if (!client || statusSaving) return
    setStatusSaving(true)
    try {
      const updated = await updateClientStatus(client.id, !client.isActive)
      setClient(updated)
      setStatusOpen(false)
      toast.notify({
        variant: 'success',
        title: t('coach:clients.statusSuccessTitle'),
        message: updated.isActive ? t('coach:clients.activatedMessage') : t('coach:clients.deactivatedMessage'),
      })
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setError('not_found')
        setStatusOpen(false)
      } else {
        toast.notify({
          variant: 'error',
          title: t('coach:clients.statusErrorTitle'),
          message: t('coach:clients.statusErrorMessage'),
        })
      }
    } finally {
      setStatusSaving(false)
    }
  }

  function openReset() {
    setResetResult(null)
    setCopied(false)
    setResetOpen(true)
  }

  async function onResetPassword() {
    if (!client || resetting) return
    setResetting(true)
    try {
      const result = await resetClientPassword(client.id)
      setResetResult(result)
      setCopied(false)
      await load()
      toast.notify({
        variant: 'success',
        title: t('coach:clients.reset.successTitle'),
        message: t('coach:clients.reset.successMessage'),
      })
    } catch {
      toast.notify({
        variant: 'error',
        title: t('coach:clients.reset.errorTitle'),
        message: t('coach:clients.reset.errorMessage'),
      })
    } finally {
      setResetting(false)
    }
  }

  async function copyPassword() {
    if (!resetResult) return
    try {
      await navigator.clipboard.writeText(resetResult.temporaryPassword)
      setCopied(true)
      toast.notify({
        variant: 'success',
        title: t('coach:clients.reset.copied'),
        message: t('coach:clients.reset.resultDescription'),
      })
    } catch {
      toast.notify({
        variant: 'error',
        title: t('coach:clients.reset.copyError'),
        message: t('coach:clients.reset.notice'),
      })
    }
  }

  const genderOptions = [
    { value: '', label: t('coach:clients.form.genderPlaceholder') },
    { value: 'male', label: t('coach:clients.form.genderMale') },
    { value: 'female', label: t('coach:clients.form.genderFemale') },
    { value: 'other', label: t('coach:clients.form.genderOther') },
  ]

  const goalOptions = [
    { value: '', label: t('common:selectOption') },
    ...(['FatLoss', 'MuscleGain', 'Maintenance', 'Strength', 'GeneralFitness', 'Other'] as const).map((value) => ({
      value,
      label: t(`coach:clients.form.goals.${value}`),
    })),
  ]

  const experienceOptions = [
    { value: '', label: t('common:selectOption') },
    ...(['Beginner', 'Intermediate', 'Advanced'] as const).map((value) => ({
      value,
      label: t(`coach:clients.form.experience.${value}`),
    })),
  ]

  const locationOptions = [
    { value: '', label: t('common:selectOption') },
    ...(['Gym', 'Home', 'Both'] as const).map((value) => ({
      value,
      label: t(`coach:clients.form.locations.${value}`),
    })),
  ]

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Spinner label={t('coach:clients.loadingProfile')} />
      </div>
    )
  }

  if (error || !client) {
    const title =
      error === 'not_found' ? t('coach:clients.notFoundTitle')
      : error === 'forbidden' ? t('coach:clients.forbiddenTitle')
      : t('coach:clients.profileLoadError')
    const description =
      error === 'not_found' ? t('coach:clients.notFoundDesc')
      : error === 'forbidden' ? t('coach:clients.forbiddenDesc')
      : t('coach:clients.profileLoadErrorDesc')
    return (
      <div className="space-y-4">
        <Link to={routePaths.coach.clients} className="inline-flex items-center gap-2 text-sm text-brand-text-secondary hover:text-brand-text">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('coach:clients.backToClients')}
        </Link>
        <EmptyState
          icon={<UserCircle className="h-6 w-6" aria-hidden="true" />}
          title={title}
          description={description}
          action={<Button variant="secondary" onClick={() => void load()}>{t('coach:clients.retry')}</Button>}
        />
      </div>
    )
  }

  const notProvided = t('coach:clients.notProvided')
  const locale = i18n.language.startsWith('ar') ? 'ar-EG' : 'en-US'
  const enumLabel = (group: 'gender' | 'goals' | 'experience' | 'locations', value: string | null | undefined) =>
    value ? t(`coach:clients.form.${group}.${value}`, { defaultValue: value }) : notProvided

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <Link to={routePaths.coach.clients} className="inline-flex w-fit items-center gap-2 text-sm text-brand-text-secondary hover:text-brand-text">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('coach:clients.backToClients')}
        </Link>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-3xl font-bold tracking-tight text-brand-text break-words">{client.fullName}</h1>
              <Badge variant={client.isActive ? 'success' : 'warning'}>
                {client.isActive ? t('coach:clients.status.active') : t('coach:clients.status.inactive')}
              </Badge>
            </div>
            <p className="mt-2 text-brand-text-secondary break-all">{client.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={openReset} leadingIcon={<KeyRound className="h-4 w-4" />}>
              {t('coach:clients.reset.button')}
            </Button>
            <Button variant="secondary" onClick={() => setStatusOpen(true)}>
              {client.isActive ? t('coach:clients.deactivate') : t('coach:clients.activate')}
            </Button>
            <Button onClick={openEdit}>{t('common:edit')}</Button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <h2 className="text-h4 text-brand-text">{t('coach:clients.profile.accountTitle')}</h2>
          </CardHeader>
          <CardContent>
            <dl className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-brand-text-muted" aria-hidden="true" />
                <div className="min-w-0">
                  <dt className="text-brand-text-muted">{t('coach:clients.form.emailLabel')}</dt>
                  <dd className="break-all text-brand-text">{client.email}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-brand-text-muted" aria-hidden="true" />
                <div>
                  <dt className="text-brand-text-muted">{t('coach:clients.form.phoneLabel')}</dt>
                  <dd className="text-brand-text">{client.phoneNumber || notProvided}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-4 w-4 text-brand-text-muted" aria-hidden="true" />
                <div>
                  <dt className="text-brand-text-muted">{t('coach:clients.profile.createdAt')}</dt>
                  <dd className="text-brand-text">{formatDate(client.createdAtUtc, locale)}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Shield className="mt-0.5 h-4 w-4 text-brand-text-muted" aria-hidden="true" />
                <div>
                  <dt className="text-brand-text-muted">{t('coach:clients.table.status')}</dt>
                  <dd className="text-brand-text">{client.isActive ? t('coach:clients.status.active') : t('coach:clients.status.inactive')}</dd>
                </div>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <h2 className="text-h4 text-brand-text">{t('coach:clients.profile.personalTitle')}</h2>
            <p className="mt-1 text-sm text-brand-text-secondary">{t('coach:clients.profile.personalDesc')}</p>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-4 sm:grid-cols-2">
              <ValueRow label={t('coach:clients.form.fullNameLabel')} value={client.fullName} />
              <ValueRow label={t('coach:clients.form.dateOfBirthLabel')} value={formatDateOnly(client.dateOfBirth, locale) || notProvided} />
              <ValueRow label={t('coach:clients.form.genderLabel')} value={enumLabel('gender', client.gender)} />
              <ValueRow label={t('coach:clients.form.heightCmLabel')} value={client.heightCm === null || client.heightCm === undefined ? notProvided : `${client.heightCm} cm`} />
              <ValueRow label={t('coach:clients.profile.updatedAt')} value={formatDate(client.updatedAtUtc, locale)} />
            </dl>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-h4 text-brand-text">{t('coach:clients.profile.goalsTitle')}</h2>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            <ValueRow label={t('coach:clients.form.primaryGoalLabel')} value={enumLabel('goals', client.primaryGoal)} />
            <ValueRow label={t('coach:clients.form.experienceLevelLabel')} value={enumLabel('experience', client.experienceLevel)} />
            <ValueRow label={t('coach:clients.form.trainingLocationLabel')} value={enumLabel('locations', client.trainingLocation)} />
            <ValueRow label={t('coach:clients.form.trainingDaysPerWeekLabel')} value={client.trainingDaysPerWeek ?? notProvided} />
            <div className="sm:col-span-2">
              <ValueRow label={t('coach:clients.form.goalDetailsLabel')} value={client.goalDetails || notProvided} />
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-h4 text-brand-text">{t('coach:clients.profile.healthTitle')}</h2>
          <p className="mt-1 text-sm text-brand-text-secondary">{t('coach:clients.profile.privateNote')}</p>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <ValueRow label={t('coach:clients.form.healthNotesLabel')} value={client.healthNotes || notProvided} />
            </div>
            <ValueRow label={t('coach:clients.form.whatsappNumberLabel')} value={client.whatsappNumber || notProvided} />
            <ValueRow label={t('coach:clients.form.emergencyContactNameLabel')} value={client.emergencyContactName || notProvided} />
            <ValueRow label={t('coach:clients.form.emergencyContactPhoneLabel')} value={client.emergencyContactPhone || notProvided} />
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-h4 text-brand-text">{t('coach:clients.profile.coachNotesTitle')}</h2>
          <p className="mt-1 text-sm text-brand-text-secondary">{t('coach:clients.profile.privateNote')}</p>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap text-brand-text">{client.coachNotes || notProvided}</p>
        </CardContent>
      </Card>

      <ClientSubscriptionSection clientId={client.id} clientName={client.fullName} clientPhone={client.whatsappNumber || client.phoneNumber} />

      <ClientWorkoutSection clientId={client.id} clientName={client.fullName} />

      <Card>
        <CardHeader>
          <h2 className="text-h4 text-brand-text">{t('coach:clients.profile.futureTitle')}</h2>
          <p className="mt-1 text-sm text-brand-text-secondary">{t('coach:clients.profile.futureDesc')}</p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {(['assessments', 'nutrition'] as const).map((key) => (
              <div key={key} className="rounded-xl border border-brand-border-subtle bg-brand-background-elevated p-4">
                <p className="font-medium text-brand-text">{t(`coach:clients.profile.future.${key}`)}</p>
                <p className="mt-2 text-sm text-brand-text-muted">{t('coach:clients.profile.futureComingSoon')}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={editOpen}
        onClose={() => { if (!saving) setEditOpen(false) }}
        title={t('coach:clients.editTitle')}
        description={t('coach:clients.editDescription')}
        size="lg"
        footer={(
          <>
            <Button variant="secondary" type="button" onClick={() => setEditOpen(false)} disabled={saving}>{t('common:cancel')}</Button>
            <Button type="submit" form="edit-client-form" loading={saving} disabled={saving}>{t('common:save')}</Button>
          </>
        )}
      >
        <form id="edit-client-form" onSubmit={onSave} className="space-y-4" noValidate>
          <FormSection title={t('coach:clients.form.sectionAccount')}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label={t('coach:clients.form.fullNameLabel')} value={form.fullName} onChange={(e) => update('fullName', e.target.value)} error={formErrors.fullName} required maxLength={200} disabled={saving} />
              <Input label={t('coach:clients.form.emailLabel')} type="email" value={form.email} onChange={(e) => update('email', e.target.value)} error={formErrors.email} required maxLength={256} disabled={saving} />
            </div>
          </FormSection>

          <FormSection title={t('coach:clients.form.sectionPersonal')}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label={t('coach:clients.form.phoneLabel')} value={form.phoneNumber} onChange={(e) => update('phoneNumber', e.target.value)} error={formErrors.phoneNumber} maxLength={30} disabled={saving} />
              <Input label={t('coach:clients.form.dateOfBirthLabel')} type="date" value={form.dateOfBirth} onChange={(e) => update('dateOfBirth', e.target.value)} error={formErrors.dateOfBirth} disabled={saving} />
              <Select label={t('coach:clients.form.genderLabel')} value={form.gender} onChange={(e) => update('gender', e.target.value as ClientFormState['gender'])} options={genderOptions} error={formErrors.gender} disabled={saving} />
              <Input label={t('coach:clients.form.heightCmLabel')} type="number" inputMode="decimal" min={100} max={250} step="0.01" value={form.heightCm} onChange={(e) => update('heightCm', e.target.value)} error={formErrors.heightCm} helperText={t('coach:clients.form.heightCmHelp')} disabled={saving} />
            </div>
          </FormSection>

          <FormSection title={t('coach:clients.form.sectionGoals')}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label={t('coach:clients.form.primaryGoalLabel')} value={form.primaryGoal} onChange={(e) => update('primaryGoal', e.target.value as ClientFormState['primaryGoal'])} options={goalOptions} error={formErrors.primaryGoal} disabled={saving} />
              <Select label={t('coach:clients.form.experienceLevelLabel')} value={form.experienceLevel} onChange={(e) => update('experienceLevel', e.target.value as ClientFormState['experienceLevel'])} options={experienceOptions} error={formErrors.experienceLevel} disabled={saving} />
              <Select label={t('coach:clients.form.trainingLocationLabel')} value={form.trainingLocation} onChange={(e) => update('trainingLocation', e.target.value as ClientFormState['trainingLocation'])} options={locationOptions} error={formErrors.trainingLocation} disabled={saving} />
              <Input label={t('coach:clients.form.trainingDaysPerWeekLabel')} type="number" inputMode="numeric" min={1} max={7} step={1} value={form.trainingDaysPerWeek} onChange={(e) => update('trainingDaysPerWeek', e.target.value)} error={formErrors.trainingDaysPerWeek} helperText={t('coach:clients.form.trainingDaysHelp')} disabled={saving} />
              <div className="sm:col-span-2">
                <Textarea label={t('coach:clients.form.goalDetailsLabel')} value={form.goalDetails} onChange={(e) => update('goalDetails', e.target.value)} placeholder={t('coach:clients.form.goalDetailsPlaceholder')} error={formErrors.goalDetails} maxLength={1000} rows={3} disabled={saving} />
              </div>
            </div>
          </FormSection>

          <FormSection title={t('coach:clients.form.sectionHealth')}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Textarea label={t('coach:clients.form.healthNotesLabel')} value={form.healthNotes} onChange={(e) => update('healthNotes', e.target.value)} placeholder={t('coach:clients.form.healthNotesPlaceholder')} error={formErrors.healthNotes} maxLength={2000} rows={3} disabled={saving} />
              </div>
              <Input label={t('coach:clients.form.whatsappNumberLabel')} value={form.whatsappNumber} onChange={(e) => update('whatsappNumber', e.target.value)} error={formErrors.whatsappNumber} maxLength={30} disabled={saving} />
              <Input label={t('coach:clients.form.emergencyContactNameLabel')} value={form.emergencyContactName} onChange={(e) => update('emergencyContactName', e.target.value)} error={formErrors.emergencyContactName} maxLength={200} disabled={saving} />
              <Input label={t('coach:clients.form.emergencyContactPhoneLabel')} value={form.emergencyContactPhone} onChange={(e) => update('emergencyContactPhone', e.target.value)} error={formErrors.emergencyContactPhone} maxLength={30} disabled={saving} />
            </div>
          </FormSection>

          <FormSection title={t('coach:clients.form.sectionCoachNotes')}>
            <Textarea label={t('coach:clients.form.coachNotesLabel')} value={form.coachNotes} onChange={(e) => update('coachNotes', e.target.value)} placeholder={t('coach:clients.form.coachNotesPlaceholder')} error={formErrors.coachNotes} maxLength={4000} rows={4} disabled={saving} />
          </FormSection>

          <p className="text-xs text-brand-text-muted">{t('coach:clients.form.requiredNote')}</p>
        </form>
      </Dialog>

      <Dialog
        open={resetOpen}
        onClose={() => { if (!resetting) setResetOpen(false) }}
        title={resetResult ? t('coach:clients.reset.resultTitle') : t('coach:clients.reset.confirmTitle')}
        description={resetResult ? t('coach:clients.reset.resultDescription') : t('coach:clients.reset.confirmDescription')}
        size="md"
        footer={resetResult ? (
          <>
            <Button variant="secondary" type="button" onClick={() => setResetOpen(false)}>{t('coach:clients.reset.close')}</Button>
            <Button type="button" onClick={() => void copyPassword()} leadingIcon={<Copy className="h-4 w-4" />}>
              {copied ? t('coach:clients.reset.copied') : t('coach:clients.reset.copy')}
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" type="button" onClick={() => setResetOpen(false)} disabled={resetting}>{t('common:cancel')}</Button>
            <Button type="button" variant="danger" onClick={() => void onResetPassword()} loading={resetting} disabled={resetting}>
              {resetting ? t('coach:clients.reset.working') : t('coach:clients.reset.confirm')}
            </Button>
          </>
        )}
      >
        {resetResult ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-warning-border bg-warning-background px-4 py-3 text-body-small text-warning-text" role="status">
              {t('coach:clients.reset.notice')}
            </div>
            <div className="rounded-lg border border-brand-border bg-brand-background-elevated p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-text-muted">
                {t('coach:clients.reset.passwordLabel')}
              </p>
              <p className="mt-1 break-all font-mono text-body text-brand-text" data-testid="reset-temporary-password">
                {resetResult.temporaryPassword}
              </p>
            </div>
            <p className="text-body-small text-brand-text-secondary">{t('coach:clients.reset.resultDescription')}</p>
            <a
              href={buildWhatsAppUrl(t('coach:clients.reset.whatsappMessage', { name: client.fullName }))}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-brand-border px-3 py-2 text-label font-medium text-brand-text transition-colors hover:bg-brand-surface-muted focus-visible:shadow-focus focus-visible:outline-none"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {t('coach:clients.reset.whatsapp')}
            </a>
          </div>
        ) : (
          <p className="text-sm text-brand-text-secondary">{t('coach:clients.reset.warning')}</p>
        )}
      </Dialog>

      <Dialog
        open={statusOpen}
        onClose={() => { if (!statusSaving) setStatusOpen(false) }}
        title={client.isActive ? t('coach:clients.deactivateTitle') : t('coach:clients.activateTitle')}
        description={client.isActive ? t('coach:clients.deactivateDescription') : t('coach:clients.activateDescription')}
        size="sm"
        footer={(
          <>
            <Button variant="secondary" type="button" onClick={() => setStatusOpen(false)} disabled={statusSaving}>{t('common:cancel')}</Button>
            <Button variant={client.isActive ? 'danger' : 'primary'} onClick={() => void onConfirmStatus()} loading={statusSaving} disabled={statusSaving}>
              {client.isActive ? t('coach:clients.deactivateConfirm') : t('coach:clients.activateConfirm')}
            </Button>
          </>
        )}
      >
        <p className="text-sm text-brand-text-secondary">
          {client.isActive ? t('coach:clients.deactivateImpact') : t('coach:clients.activateImpact')}
        </p>
      </Dialog>
    </div>
  )
}
