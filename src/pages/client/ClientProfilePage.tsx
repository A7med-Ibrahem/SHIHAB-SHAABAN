import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, KeyRound, RefreshCw, UserRound } from 'lucide-react'
import { Avatar, Badge, Button, Card, CardContent, CardHeader, EmptyState, Input, Select, Spinner, Textarea, useToast } from '@/components/ui'
import { getClientDashboard, getClientProfile, updateClientProfile } from '@/features/client/api'
import type {
  ClientDashboardDto,
  ClientGoal,
  ClientSelfProfile,
  ExperienceLevel,
  TrainingLocation,
  UpdateClientSelfProfilePayload,
} from '@/features/client/types'
import { ApiError } from '@/lib/api/client'
import { apiFieldErrors } from '@/lib/api/fieldErrors'
import { routePaths } from '@/routes/routePaths'

type FormState = {
  fullName: string
  phoneNumber: string
  dateOfBirth: string
  gender: '' | 'male' | 'female' | 'other'
  heightCm: string
  primaryGoal: '' | ClientGoal
  goalDetails: string
  experienceLevel: '' | ExperienceLevel
  trainingLocation: '' | TrainingLocation
  trainingDaysPerWeek: string
  healthNotes: string
  whatsappNumber: string
  emergencyContactName: string
  emergencyContactPhone: string
}

type FormErrors = Partial<Record<keyof FormState, string>>

function toForm(profile: ClientSelfProfile): FormState {
  const gender = profile.gender ?? ''
  return {
    fullName: profile.fullName ?? '',
    phoneNumber: profile.phoneNumber ?? '',
    dateOfBirth: profile.dateOfBirth ?? '',
    gender: gender === 'male' || gender === 'female' || gender === 'other' ? gender : '',
    heightCm: profile.heightCm === null || profile.heightCm === undefined ? '' : String(profile.heightCm),
    primaryGoal: profile.primaryGoal ?? '',
    goalDetails: profile.goalDetails ?? '',
    experienceLevel: profile.experienceLevel ?? '',
    trainingLocation: profile.trainingLocation ?? '',
    trainingDaysPerWeek: profile.trainingDaysPerWeek === null || profile.trainingDaysPerWeek === undefined ? '' : String(profile.trainingDaysPerWeek),
    healthNotes: profile.healthNotes ?? '',
    whatsappNumber: profile.whatsappNumber ?? '',
    emergencyContactName: profile.emergencyContactName ?? '',
    emergencyContactPhone: profile.emergencyContactPhone ?? '',
  }
}

function toPayload(form: FormState): UpdateClientSelfProfilePayload {
  return {
    fullName: form.fullName.trim(),
    phoneNumber: form.phoneNumber.trim() || null,
    dateOfBirth: form.dateOfBirth || null,
    gender: form.gender || null,
    heightCm: form.heightCm.trim() === '' ? null : Number(form.heightCm),
    primaryGoal: form.primaryGoal || null,
    goalDetails: form.goalDetails.trim() || null,
    experienceLevel: form.experienceLevel || null,
    trainingLocation: form.trainingLocation || null,
    trainingDaysPerWeek: form.trainingDaysPerWeek.trim() === '' ? null : Number(form.trainingDaysPerWeek),
    healthNotes: form.healthNotes.trim() || null,
    whatsappNumber: form.whatsappNumber.trim() || null,
    emergencyContactName: form.emergencyContactName.trim() || null,
    emergencyContactPhone: form.emergencyContactPhone.trim() || null,
  }
}

export function ClientProfilePage() {
  const { t, i18n } = useTranslation(['client', 'common'])
  const toast = useToast()
  const navigate = useNavigate()

  const [profile, setProfile] = useState<ClientSelfProfile | null>(null)
  const [dashboard, setDashboard] = useState<ClientDashboardDto | null>(null)
  const [form, setForm] = useState<FormState | null>(null)
  const [formErrors, setFormErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true)
    setError(null)
    try {
      const [profileData, dashboardData] = await Promise.all([
        getClientProfile(signal),
        getClientDashboard(),
      ])
      if (signal?.aborted) return
      setProfile(profileData)
      setDashboard(dashboardData)
      setForm(toForm(profileData))
      setFormErrors({})
    } catch {
      if (signal?.aborted) return
      setError(t('client:profile.loadError'))
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [t])

  useEffect(() => {
    const controller = new AbortController()
    queueMicrotask(() => { void load(controller.signal) })
    return () => controller.abort()
  }, [load])

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev))
    setFormErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function validate(): boolean {
    if (!form) return false
    const next: FormErrors = {}
    const name = form.fullName.trim()
    if (!name) next.fullName = t('client:profile.validation.required')
    else if (name.length < 2) next.fullName = t('client:profile.validation.nameMin')
    else if (name.length > 200) next.fullName = t('client:profile.validation.nameMax')

    if (form.phoneNumber.trim().length > 30) next.phoneNumber = t('client:profile.validation.phoneMax')
    if (form.heightCm.trim()) {
      const height = Number(form.heightCm)
      if (!Number.isFinite(height) || height < 100 || height > 250) {
        next.heightCm = t('client:profile.validation.heightRange')
      }
    }
    if (form.trainingDaysPerWeek.trim()) {
      const days = Number(form.trainingDaysPerWeek)
      if (!Number.isInteger(days) || days < 1 || days > 7) {
        next.trainingDaysPerWeek = t('client:profile.validation.daysRange')
      }
    }
    if (form.goalDetails.trim().length > 1000) next.goalDetails = t('client:profile.validation.goalDetailsMax')
    if (form.healthNotes.trim().length > 2000) next.healthNotes = t('client:profile.validation.healthNotesMax')
    if (form.whatsappNumber.trim().length > 30) next.whatsappNumber = t('client:profile.validation.whatsappMax')
    if (form.emergencyContactName.trim().length > 200) next.emergencyContactName = t('client:profile.validation.emergencyNameMax')
    if (form.emergencyContactPhone.trim().length > 30) next.emergencyContactPhone = t('client:profile.validation.emergencyPhoneMax')

    setFormErrors(next)
    return Object.keys(next).length === 0
  }

  async function onSave(event: FormEvent) {
    event.preventDefault()
    if (!form || saving) return
    if (!validate()) return

    setSaving(true)
    try {
      const updated = await updateClientProfile(toPayload(form))
      setProfile(updated)
      setForm(toForm(updated))
      setFormErrors({})
      try {
        setDashboard(await getClientDashboard())
      } catch {
        // Keep the previous completion indicator if the second request fails.
      }
      toast.notify({
        variant: 'success',
        title: t('client:profile.successTitle'),
        message: t('client:profile.successMessage'),
      })
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        const serverErrors = apiFieldErrors<keyof FormErrors>(err.payload)
        if (Object.keys(serverErrors).length > 0) {
          setFormErrors((prev) => ({ ...prev, ...serverErrors }))
          toast.notify({
            variant: 'error',
            title: t('client:profile.errorTitle'),
            message: t('client:profile.errorMessage'),
          })
          return
        }
        if (err.payload?.detail) setError(err.payload.detail)
      } else {
        setError(t('client:profile.errorMessage'))
      }
      toast.notify({
        variant: 'error',
        title: t('client:profile.errorTitle'),
        message: t('client:profile.errorMessage'),
      })
    } finally {
      setSaving(false)
    }
  }

  const goalOptions = [
    { value: 'FatLoss', label: t('client:profile.options.primaryGoal.FatLoss') },
    { value: 'MuscleGain', label: t('client:profile.options.primaryGoal.MuscleGain') },
    { value: 'Maintenance', label: t('client:profile.options.primaryGoal.Maintenance') },
    { value: 'Strength', label: t('client:profile.options.primaryGoal.Strength') },
    { value: 'GeneralFitness', label: t('client:profile.options.primaryGoal.GeneralFitness') },
    { value: 'Other', label: t('client:profile.options.primaryGoal.Other') },
  ] as const

  const experienceOptions = [
    { value: 'Beginner', label: t('client:profile.options.experienceLevel.Beginner') },
    { value: 'Intermediate', label: t('client:profile.options.experienceLevel.Intermediate') },
    { value: 'Advanced', label: t('client:profile.options.experienceLevel.Advanced') },
  ] as const

  const locationOptions = [
    { value: 'Gym', label: t('client:profile.options.trainingLocation.Gym') },
    { value: 'Home', label: t('client:profile.options.trainingLocation.Home') },
    { value: 'Both', label: t('client:profile.options.trainingLocation.Both') },
  ] as const

  const genderOptions = [
    { value: 'male', label: t('client:profile.options.gender.male') },
    { value: 'female', label: t('client:profile.options.gender.female') },
    { value: 'other', label: t('client:profile.options.gender.other') },
  ] as const

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center gap-3 py-16 text-brand-text-secondary" role="status" aria-live="polite">
          <Spinner size="md" />
          <span className="text-body">{t('common:loading')}</span>
        </div>
      </div>
    )
  }

  if (error || !profile || !form) {
    return (
      <div className="mx-auto max-w-4xl">
        <Card>
          <CardContent className="py-8">
            <EmptyState
              icon={<RefreshCw />}
              title={t('client:profile.loadErrorTitle')}
              description={error ?? t('client:profile.loadError')}
              action={<Button variant="outline" onClick={() => void load()}>{t('common:retry')}</Button>}
            />
          </CardContent>
        </Card>
      </div>
    )
  }

  const completion = dashboard?.profileCompletion
  const locale = i18n.language.startsWith('ar') ? 'ar-EG' : 'en-US'

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          to={routePaths.client.root}
          className="inline-flex items-center gap-2 text-label font-medium text-brand-text-secondary transition-colors hover:text-brand-text"
        >
          <ArrowLeft aria-hidden="true" className="size-4 rtl:-scale-x-100" />
          {t('client:profile.backToDashboard')}
        </Link>
        <h2 className="mt-3 text-h2 text-brand-text">{t('client:profile.title')}</h2>
        <p className="mt-2 text-body text-brand-text-secondary">{t('client:profile.subtitle')}</p>
      </div>

      {completion && (
        <Card>
          <CardContent className="p-5 md:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="text-h4 text-brand-text">{t('client:dashboard.profileCompletion')}</h3>
                <p className="mt-1 text-body-small text-brand-text-secondary">
                  {t('client:dashboard.completedCount', { completed: completion.completedCount, total: completion.totalCount })}
                </p>
              </div>
              <p className="text-h3 font-bold text-brand-primary">{completion.percentage}%</p>
            </div>
            <div
              className="mt-4 h-2 w-full overflow-hidden rounded-full bg-brand-surface-muted"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completion.percentage}
              aria-label={t('client:dashboard.profileCompletion')}
            >
              <div className="h-full rounded-full bg-brand-primary" style={{ width: `${completion.percentage}%` }} />
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center md:p-8">
          <Avatar name={profile.fullName} alt="" size="lg" className="shrink-0" />
          <div className="min-w-0">
            <p className="text-h3 break-words text-brand-text">{profile.fullName}</p>
            <p className="mt-1 break-all text-body text-brand-text-secondary">{profile.email}</p>
            <div className="mt-3">
              <Badge variant={profile.isActive ? 'success' : 'error'}>
                {profile.isActive ? t('client:dashboard.active') : t('client:dashboard.inactive')}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <form onSubmit={onSave} noValidate className="space-y-6">
        <Card>
          <CardHeader>
            <h3 className="flex items-center gap-2 text-h4 text-brand-text">
              <UserRound aria-hidden="true" className="size-5 text-brand-primary" />
              {t('client:profile.sections.account')}
            </h3>
            <p className="mt-1 text-body-small text-brand-text-secondary">{t('client:profile.editableNote')}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t('client:profile.fields.fullName')}
                value={form.fullName}
                onChange={(event) => update('fullName', event.target.value)}
                error={formErrors.fullName}
                required
                maxLength={200}
                autoComplete="name"
                disabled={saving}
              />
              <div>
                <Input
                  label={t('client:profile.fields.email')}
                  value={profile.email}
                  readOnly
                  disabled
                  helperText={t('client:profile.emailNotice')}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-h4 text-brand-text">{t('client:profile.sections.basics')}</h3>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t('client:profile.fields.phoneNumber')}
                value={form.phoneNumber}
                onChange={(event) => update('phoneNumber', event.target.value)}
                error={formErrors.phoneNumber}
                maxLength={30}
                autoComplete="tel"
                disabled={saving}
              />
              <Input
                label={t('client:profile.fields.dateOfBirth')}
                type="date"
                value={form.dateOfBirth}
                onChange={(event) => update('dateOfBirth', event.target.value)}
                error={formErrors.dateOfBirth}
                disabled={saving}
              />
              <Select
                label={t('client:profile.fields.gender')}
                value={form.gender}
                onChange={(event) => update('gender', event.target.value as FormState['gender'])}
                options={genderOptions}
                error={formErrors.gender}
                disabled={saving}
              />
              <Input
                label={t('client:profile.fields.heightCm')}
                type="number"
                inputMode="decimal"
                min={100}
                max={250}
                step="0.01"
                value={form.heightCm}
                onChange={(event) => update('heightCm', event.target.value)}
                error={formErrors.heightCm}
                helperText={t('client:profile.helpers.heightCm')}
                disabled={saving}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-h4 text-brand-text">{t('client:profile.sections.goals')}</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label={t('client:profile.fields.primaryGoal')}
                value={form.primaryGoal}
                onChange={(event) => update('primaryGoal', event.target.value as FormState['primaryGoal'])}
                options={goalOptions}
                error={formErrors.primaryGoal}
                disabled={saving}
              />
              <Select
                label={t('client:profile.fields.experienceLevel')}
                value={form.experienceLevel}
                onChange={(event) => update('experienceLevel', event.target.value as FormState['experienceLevel'])}
                options={experienceOptions}
                error={formErrors.experienceLevel}
                disabled={saving}
              />
              <Select
                label={t('client:profile.fields.trainingLocation')}
                value={form.trainingLocation}
                onChange={(event) => update('trainingLocation', event.target.value as FormState['trainingLocation'])}
                options={locationOptions}
                error={formErrors.trainingLocation}
                disabled={saving}
              />
              <Input
                label={t('client:profile.fields.trainingDaysPerWeek')}
                type="number"
                inputMode="numeric"
                min={1}
                max={7}
                step={1}
                value={form.trainingDaysPerWeek}
                onChange={(event) => update('trainingDaysPerWeek', event.target.value)}
                error={formErrors.trainingDaysPerWeek}
                helperText={t('client:profile.helpers.trainingDaysPerWeek')}
                disabled={saving}
              />
            </div>
            <Textarea
              label={t('client:profile.fields.goalDetails')}
              value={form.goalDetails}
              onChange={(event) => update('goalDetails', event.target.value)}
              placeholder={t('client:profile.placeholders.goalDetails')}
              error={formErrors.goalDetails}
              maxLength={1000}
              rows={4}
              disabled={saving}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-h4 text-brand-text">{t('client:profile.sections.health')}</h3>
            <p className="mt-1 text-body-small text-brand-text-secondary">{t('client:profile.healthNote')}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              label={t('client:profile.fields.healthNotes')}
              value={form.healthNotes}
              onChange={(event) => update('healthNotes', event.target.value)}
              placeholder={t('client:profile.placeholders.healthNotes')}
              error={formErrors.healthNotes}
              maxLength={2000}
              rows={4}
              disabled={saving}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t('client:profile.fields.whatsappNumber')}
                value={form.whatsappNumber}
                onChange={(event) => update('whatsappNumber', event.target.value)}
                error={formErrors.whatsappNumber}
                maxLength={30}
                autoComplete="tel"
                disabled={saving}
              />
              <Input
                label={t('client:profile.fields.emergencyContactName')}
                value={form.emergencyContactName}
                onChange={(event) => update('emergencyContactName', event.target.value)}
                error={formErrors.emergencyContactName}
                maxLength={200}
                disabled={saving}
              />
              <Input
                label={t('client:profile.fields.emergencyContactPhone')}
                value={form.emergencyContactPhone}
                onChange={(event) => update('emergencyContactPhone', event.target.value)}
                error={formErrors.emergencyContactPhone}
                maxLength={30}
                autoComplete="tel"
                disabled={saving}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-body-small text-brand-text-muted">
            {t('client:profile.memberSince', { date: new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(profile.createdAtUtc)) })}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => { setForm(toForm(profile)); setFormErrors({}) }}
              disabled={saving}
            >
              {t('common:cancel')}
            </Button>
            <Button type="submit" loading={saving} disabled={saving}>
              {saving ? t('client:profile.saving') : t('client:profile.save')}
            </Button>
          </div>
        </div>
      </form>

      <Card>
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <KeyRound aria-hidden="true" className="mt-0.5 size-5 text-brand-primary" />
            <div>
              <h3 className="text-h4 text-brand-text">{t('client:profile.passwordTitle')}</h3>
              <p className="mt-1 text-body-small text-brand-text-secondary">{t('client:profile.passwordDesc')}</p>
            </div>
          </div>
          <Button variant="secondary" onClick={() => navigate(routePaths.public.changePassword)}>
            {t('client:profile.changePassword')}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
