import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Calendar, Mail, Phone, Shield, UserCircle } from 'lucide-react'
import { Badge, Button, Card, CardContent, CardHeader, Dialog, EmptyState, Input, Select, Spinner, Textarea, useToast } from '@/components/ui'
import { ApiError } from '@/lib/api/client'
import { getClient, updateClient, updateClientStatus } from '@/features/clients/api'
import type { ClientProfile, UpdateClientPayload } from '@/features/clients/types'
import { routePaths } from '@/routes/routePaths'

type FormState = {
  fullName: string
  email: string
  phoneNumber: string
  dateOfBirth: string
  gender: '' | 'male' | 'female' | 'other'
  coachNotes: string
}

type FormErrors = Partial<Record<keyof FormState, string>>

function toForm(client: ClientProfile): FormState {
  return {
    fullName: client.fullName ?? '',
    email: client.email ?? '',
    phoneNumber: client.phoneNumber ?? '',
    dateOfBirth: client.dateOfBirth ?? '',
    gender: (client.gender as FormState['gender']) || '',
    coachNotes: client.coachNotes ?? '',
  }
}

function formatDate(value: string, locale: string): string {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' }).format(d)
}

function formatDateOnly(value: string | null | undefined, locale: string): string {
  if (!value) return ''
  // date-only may come as YYYY-MM-DD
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
  const [form, setForm] = useState<FormState>({ fullName: '', email: '', phoneNumber: '', dateOfBirth: '', gender: '', coachNotes: '' })
  const [formErrors, setFormErrors] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)

  const [statusOpen, setStatusOpen] = useState(false)
  const [statusSaving, setStatusSaving] = useState(false)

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
    setForm(toForm(client))
    setFormErrors({})
    setEditOpen(true)
  }

  function validate(): boolean {
    const next: FormErrors = {}
    const name = form.fullName.trim()
    const email = form.email.trim()
    if (!name) next.fullName = t('coach:clients.validation.required')
    else if (name.length < 2) next.fullName = t('coach:clients.validation.nameMin')
    if (!email) next.email = t('coach:clients.validation.required')
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = t('coach:clients.validation.email')
    if (form.phoneNumber.trim().length > 30) next.phoneNumber = t('coach:clients.validation.phoneMax')
    setFormErrors(next)
    return Object.keys(next).length === 0
  }

  async function onSave(e: FormEvent) {
    e.preventDefault()
    if (!client || saving) return
    if (!validate()) return
    setSaving(true)
    try {
      const payload: UpdateClientPayload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phoneNumber: form.phoneNumber.trim() || null,
        dateOfBirth: form.dateOfBirth || null,
        gender: form.gender || null,
        coachNotes: form.coachNotes.trim() || null,
      }
      const updated = await updateClient(client.id, payload)
      setClient(updated)
      setEditOpen(false)
      toast.notify({ variant: 'success', title: t('coach:clients.updateSuccessTitle'), message: t('coach:clients.updateSuccessMessage') })
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setFormErrors((prev) => ({ ...prev, email: t('coach:clients.validation.duplicateEmail') }))
      } else if (err instanceof ApiError && err.status === 404) {
        setError('not_found')
        setEditOpen(false)
      } else {
        toast.notify({ variant: 'error', title: t('coach:clients.updateErrorTitle'), message: t('coach:clients.updateErrorMessage') })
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
      toast.notify({ variant: 'success',
        title: t('coach:clients.statusSuccessTitle'),
        message: updated.isActive ? t('coach:clients.activatedMessage') : t('coach:clients.deactivatedMessage'),
      })
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setError('not_found')
        setStatusOpen(false)
      } else {
        toast.notify({ variant: 'error', title: t('coach:clients.statusErrorTitle'), message: t('coach:clients.statusErrorMessage') })
      }
    } finally {
      setStatusSaving(false)
    }
  }

  const genderOptions = [
    { value: '', label: t('coach:clients.form.genderPlaceholder') },
    { value: 'male', label: t('coach:clients.form.genderMale') },
    { value: 'female', label: t('coach:clients.form.genderFemale') },
    { value: 'other', label: t('coach:clients.form.genderOther') },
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
                  <dd className="text-brand-text">{client.phoneNumber || t('coach:clients.notProvided')}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-4 w-4 text-brand-text-muted" aria-hidden="true" />
                <div>
                  <dt className="text-brand-text-muted">{t('coach:clients.profile.createdAt')}</dt>
                  <dd className="text-brand-text">{formatDate(client.createdAtUtc, i18n.language)}</dd>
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
              <div>
                <dt className="text-sm text-brand-text-muted">{t('coach:clients.form.fullNameLabel')}</dt>
                <dd className="mt-1 text-brand-text">{client.fullName}</dd>
              </div>
              <div>
                <dt className="text-sm text-brand-text-muted">{t('coach:clients.form.dateOfBirthLabel')}</dt>
                <dd className="mt-1 text-brand-text">{formatDateOnly(client.dateOfBirth, i18n.language) || t('coach:clients.notProvided')}</dd>
              </div>
              <div>
                <dt className="text-sm text-brand-text-muted">{t('coach:clients.form.genderLabel')}</dt>
                <dd className="mt-1 text-brand-text">
                  {client.gender ? t(`coach:clients.form.gender.${client.gender}`, { defaultValue: client.gender }) : t('coach:clients.notProvided')}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-brand-text-muted">{t('coach:clients.profile.updatedAt')}</dt>
                <dd className="mt-1 text-brand-text">{formatDate(client.updatedAtUtc, i18n.language)}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-sm text-brand-text-muted">{t('coach:clients.form.coachNotesLabel')}</dt>
                <dd className="mt-1 whitespace-pre-wrap text-brand-text">{client.coachNotes || t('coach:clients.notProvided')}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-h4 text-brand-text">{t('coach:clients.profile.futureTitle')}</h2>
          <p className="mt-1 text-sm text-brand-text-secondary">{t('coach:clients.profile.futureDesc')}</p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {(['assessments', 'workouts', 'nutrition', 'subscriptions'] as const).map((key) => (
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
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label={t('coach:clients.form.fullNameLabel')} value={form.fullName} onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))} error={formErrors.fullName} required maxLength={200} disabled={saving} />
            <Input label={t('coach:clients.form.emailLabel')} type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} error={formErrors.email} required maxLength={256} disabled={saving} />
            <Input label={t('coach:clients.form.phoneLabel')} value={form.phoneNumber} onChange={(e) => setForm((p) => ({ ...p, phoneNumber: e.target.value }))} error={formErrors.phoneNumber} maxLength={30} disabled={saving} />
            <Input label={t('coach:clients.form.dateOfBirthLabel')} type="date" value={form.dateOfBirth} onChange={(e) => setForm((p) => ({ ...p, dateOfBirth: e.target.value }))} disabled={saving} />
            <Select label={t('coach:clients.form.genderLabel')} value={form.gender} onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value as FormState['gender'] }))} options={genderOptions} disabled={saving} />
          </div>
          <Textarea label={t('coach:clients.form.coachNotesLabel')} value={form.coachNotes} onChange={(e) => setForm((p) => ({ ...p, coachNotes: e.target.value }))} placeholder={t('coach:clients.form.coachNotesPlaceholder')} maxLength={4000} rows={4} disabled={saving} />
        </form>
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
