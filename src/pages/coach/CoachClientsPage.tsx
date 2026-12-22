import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import { Eye, Plus, RefreshCw, Search, UserX, X } from 'lucide-react'
import { Badge, Button, Card, CardContent, CardHeader, Dialog, EmptyState, Input, Select, Spinner, Textarea, useToast } from '@/components/ui'
import { ApiError } from '@/lib/api/client'
import { apiFieldErrors } from '@/lib/api/fieldErrors'
import { createClient, listClients } from '@/features/clients/api'
import {
  emptyClientForm,
  formToClientProfileFields,
  validateClientForm,
  type ClientFormErrors,
  type ClientFormState,
} from '@/features/clients/profileForm'
import type { ClientListItem, ClientListQuery, CreateClientPayload } from '@/features/clients/types'
import { toCoachClientProfile } from '@/routes/routePaths'
import { cx } from '@/components/ui/shared/cx'

const PAGE_SIZE = 10

type StatusFilter = '' | 'active' | 'inactive'
type SortValue = 'newest' | 'oldest'

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-xl border border-brand-border-subtle bg-brand-background-elevated/40 p-4">
      <h3 className="text-label font-semibold text-brand-text">{title}</h3>
      {children}
    </section>
  )
}

function formatDate(value: string, locale: string): string {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(d)
}

export function CoachClientsPage() {
  const { t, i18n } = useTranslation(['coach', 'common', 'phase2'])
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const [items, setItems] = useState<ClientListItem[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<StatusFilter>('')
  const [sort, setSort] = useState<SortValue>('newest')

  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState<ClientFormState>(emptyClientForm)
  const [formErrors, setFormErrors] = useState<ClientFormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [createdCredentials, setCreatedCredentials] = useState<{ id: string; email: string; password: string } | null>(null)
  const [prefillFromMessage, setPrefillFromMessage] = useState(false)
  const [prefillApplied, setPrefillApplied] = useState(false)

  const prefillName = searchParams.get('fullName') ?? ''
  const prefillEmail = searchParams.get('email') ?? ''
  const prefillPhone = searchParams.get('phoneNumber') ?? ''
  const hasPrefill = Boolean(prefillName.trim() || prefillEmail.trim() || prefillPhone.trim())

  // Contact-inbox conversion only opens the form with prefilled details; it never creates an account.
  useEffect(() => {
    if (!hasPrefill || prefillApplied) return
    // Defer state writes so this effect cannot cause a cascading render.
    queueMicrotask(() => {
      setForm({
        ...emptyClientForm,
        fullName: prefillName.slice(0, 200),
        email: prefillEmail.slice(0, 256),
        phoneNumber: prefillPhone.slice(0, 30),
      })
      setPrefillFromMessage(true)
      setPrefillApplied(true)
      setCreateOpen(true)
      const next = new URLSearchParams(searchParams)
      next.delete('fullName')
      next.delete('email')
      next.delete('phoneNumber')
      setSearchParams(next, { replace: true })
    })
  }, [hasPrefill, prefillApplied, prefillEmail, prefillName, prefillPhone, searchParams, setSearchParams])

  // Debounce search input
  useEffect(() => {
    const handle = window.setTimeout(() => {
      setPage(1)
      setSearch(searchInput.trim())
    }, 350)
    return () => window.clearTimeout(handle)
  }, [searchInput])

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true)
    setError(null)
    try {
      const query: ClientListQuery = { page, pageSize: PAGE_SIZE, sort }
      if (search) query.search = search
      if (status) query.status = status
      const data = await listClients(query, signal)
      if (signal?.aborted) return
      setItems(data.items)
      setTotalPages(data.totalPages)
      setTotalCount(data.totalCount)
    } catch {
      if (signal?.aborted) return
      setError(t('coach:clients.loadError'))
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [page, search, sort, status, t])

  useEffect(() => {
    const controller = new AbortController()
    queueMicrotask(() => {
      void load(controller.signal)
    })
    return () => controller.abort()
  }, [load])

  function openCreate() {
    setForm(emptyClientForm)
    setFormErrors({})
    setCreatedCredentials(null)
    setPrefillFromMessage(false)
    setPrefillApplied(false)
    setCreateOpen(true)
  }

  function closeCreate() {
    if (submitting) return
    setCreateOpen(false)
    setFormErrors({})
    setCreatedCredentials(null)
  }

  function update<K extends keyof ClientFormState>(key: K, value: ClientFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setFormErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  async function onCreate(e: FormEvent) {
    e.preventDefault()
    if (submitting) return
    const nextErrors = validateClientForm(form, (key) => t(key), { requireEmail: true, requirePassword: true })
    setFormErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const payload: CreateClientPayload = {
        ...formToClientProfileFields(form),
        email: form.email.trim(),
        temporaryPassword: form.temporaryPassword ?? '',
        coachNotes: form.coachNotes.trim() || null,
      }
      const created = await createClient(payload)
      setCreatedCredentials({ id: created.id, email: created.email, password: form.temporaryPassword ?? '' })
      toast.notify({
        variant: 'success',
        title: t('coach:clients.createSuccessTitle'),
        message: t('coach:clients.createSuccessMessage'),
      })
      setPage(1)
      await load()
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
      } else if (err instanceof ApiError && err.status === 400) {
        toast.notify({
          variant: 'error',
          title: t('coach:clients.createErrorTitle'),
          message: err.payload?.detail ?? t('coach:clients.validation.invalidForm'),
        })
      } else {
        toast.notify({
          variant: 'error',
          title: t('coach:clients.createErrorTitle'),
          message: t('coach:clients.createErrorMessage'),
        })
      }
    } finally {
      setSubmitting(false)
    }
  }

  const showingFrom = totalCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const showingTo = Math.min(page * PAGE_SIZE, totalCount)

  const statusOptions = useMemo(() => ([
    { value: '', label: t('coach:clients.filters.all') },
    { value: 'active', label: t('coach:clients.filters.active') },
    { value: 'inactive', label: t('coach:clients.filters.inactive') },
  ]), [t])

  const sortOptions = useMemo(() => ([
    { value: 'newest', label: t('coach:clients.sort.newest') },
    { value: 'oldest', label: t('coach:clients.sort.oldest') },
  ]), [t])

  const genderOptions = useMemo(() => ([
    { value: '', label: t('coach:clients.form.genderPlaceholder') },
    { value: 'male', label: t('coach:clients.form.genderMale') },
    { value: 'female', label: t('coach:clients.form.genderFemale') },
    { value: 'other', label: t('coach:clients.form.genderOther') },
  ]), [t])

  const goalOptions = useMemo(() => ([
    { value: '', label: t('common:selectOption') },
    ...(['FatLoss', 'MuscleGain', 'Maintenance', 'Strength', 'GeneralFitness', 'Other'] as const).map((value) => ({
      value,
      label: t(`coach:clients.form.goals.${value}`),
    })),
  ]), [t])

  const experienceOptions = useMemo(() => ([
    { value: '', label: t('common:selectOption') },
    ...(['Beginner', 'Intermediate', 'Advanced'] as const).map((value) => ({
      value,
      label: t(`coach:clients.form.experience.${value}`),
    })),
  ]), [t])

  const locationOptions = useMemo(() => ([
    { value: '', label: t('common:selectOption') },
    ...(['Gym', 'Home', 'Both'] as const).map((value) => ({
      value,
      label: t(`coach:clients.form.locations.${value}`),
    })),
  ]), [t])

  const hasActiveFilters = Boolean(search || status)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-brand-text">{t('coach:clients.title')}</h1>
          <p className="mt-2 text-brand-text-secondary">{t('coach:clients.description')}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => void load()} disabled={loading} aria-label={t('coach:clients.refresh')}>
            <RefreshCw className={cx('h-4 w-4', loading && 'animate-spin')} aria-hidden="true" />
            <span className="hidden sm:inline">{t('coach:clients.refresh')}</span>
          </Button>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t('coach:clients.addClient')}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_180px_180px] lg:flex-1">
              <div className="sm:col-span-2 lg:col-span-1">
                <label htmlFor="clients-search" className="mb-2 block text-label font-semibold text-brand-text">{t('common:search')}</label>
                <div className="relative">
                  <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-text-muted" aria-hidden="true" />
                  <input
                    id="clients-search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder={t('coach:clients.searchPlaceholder')}
                    className="h-10 w-full rounded-md border border-brand-border bg-brand-background-elevated ps-10 pe-10 text-body text-brand-text placeholder:text-brand-text-muted transition-colors duration-150 hover:border-brand-border-strong focus-visible:shadow-focus focus-visible:outline-none"
                  />
                  {searchInput && (
                    <button
                      type="button"
                      onClick={() => { setSearchInput(''); setSearch(''); setPage(1) }}
                      className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-1 text-brand-text-muted hover:text-brand-text focus-visible:shadow-focus focus-visible:outline-none"
                      aria-label={t('coach:clients.clearSearch')}
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <Select
                label={t('coach:clients.filters.statusLabel')}
                value={status}
                onChange={(e) => { setStatus(e.target.value as StatusFilter); setPage(1) }}
                options={statusOptions}
              />

              <Select
                label={t('coach:clients.sort.label')}
                value={sort}
                onChange={(e) => { setSort(e.target.value as SortValue); setPage(1) }}
                options={sortOptions}
              />
            </div>

            <div className="text-sm text-brand-text-secondary">
              {t('coach:clients.pagination.showing', { from: showingFrom, to: showingTo, total: totalCount })}
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex min-h-48 items-center justify-center">
              <Spinner label={t('coach:clients.loading')} />
            </div>
          ) : error ? (
            <div className="rounded-xl border border-error-border bg-error-background px-4 py-6 text-center">
              <p className="text-error-text">{error}</p>
              <Button variant="secondary" className="mt-4" onClick={() => void load()}>{t('coach:clients.retry')}</Button>
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={<UserX className="h-6 w-6" aria-hidden="true" />}
              title={hasActiveFilters ? t('coach:clients.emptyFilteredTitle') : t('coach:clients.emptyTitle')}
              description={hasActiveFilters ? t('coach:clients.emptyFilteredDesc') : t('coach:clients.emptyDesc')}
              action={hasActiveFilters ? (
                <Button variant="secondary" onClick={() => { setSearchInput(''); setSearch(''); setStatus(''); setPage(1) }}>
                  {t('coach:clients.clearFilters')}
                </Button>
              ) : (
                <Button onClick={openCreate}><Plus className="h-4 w-4" aria-hidden="true" />{t('coach:clients.addClient')}</Button>
              )}
            />
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="min-w-full text-start text-sm">
                  <thead className="border-b border-brand-border text-brand-text-secondary">
                    <tr>
                      <th className="px-3 py-3 font-semibold">{t('coach:clients.table.name')}</th>
                      <th className="px-3 py-3 font-semibold">{t('coach:clients.table.email')}</th>
                      <th className="px-3 py-3 font-semibold">{t('coach:clients.table.phone')}</th>
                      <th className="px-3 py-3 font-semibold">{t('coach:clients.table.status')}</th>
                      <th className="px-3 py-3 font-semibold">{t('coach:clients.table.created')}</th>
                      <th className="px-3 py-3 font-semibold">{t('coach:clients.table.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((client) => (
                      <tr key={client.id} className="border-b border-brand-border-subtle align-top last:border-b-0">
                        <td className="px-3 py-3">
                          <div className="font-medium text-brand-text">{client.fullName}</div>
                        </td>
                        <td className="px-3 py-3 text-brand-text-secondary break-all">{client.email}</td>
                        <td className="px-3 py-3 text-brand-text-secondary">{client.phoneNumber || t('coach:clients.notProvided')}</td>
                        <td className="px-3 py-3">
                          <Badge variant={client.isActive ? 'success' : 'warning'}>
                            {client.isActive ? t('coach:clients.status.active') : t('coach:clients.status.inactive')}
                          </Badge>
                        </td>
                        <td className="px-3 py-3 text-brand-text-secondary whitespace-nowrap">{formatDate(client.createdAtUtc, i18n.language)}</td>
                        <td className="px-3 py-3">
                          <Link
                            to={toCoachClientProfile(client.id)}
                            className="inline-flex items-center gap-2 rounded-md border border-brand-border px-3 py-2 text-sm font-medium text-brand-text transition-colors hover:bg-brand-surface hover:border-brand-border-strong focus-visible:shadow-focus focus-visible:outline-none"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                            {t('coach:clients.view')}
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-3 md:hidden">
                {items.map((client) => (
                  <div key={client.id} className="rounded-xl border border-brand-border bg-brand-background-elevated p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-brand-text truncate">{client.fullName}</p>
                        <p className="text-sm text-brand-text-secondary break-all">{client.email}</p>
                      </div>
                      <Badge variant={client.isActive ? 'success' : 'warning'}>
                        {client.isActive ? t('coach:clients.status.active') : t('coach:clients.status.inactive')}
                      </Badge>
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <dt className="text-brand-text-muted">{t('coach:clients.table.phone')}</dt>
                        <dd className="text-brand-text-secondary">{client.phoneNumber || t('coach:clients.notProvided')}</dd>
                      </div>
                      <div>
                        <dt className="text-brand-text-muted">{t('coach:clients.table.created')}</dt>
                        <dd className="text-brand-text-secondary">{formatDate(client.createdAtUtc, i18n.language)}</dd>
                      </div>
                    </dl>
                    <Link
                      to={toCoachClientProfile(client.id)}
                      className="mt-4 inline-flex items-center gap-2 rounded-md border border-brand-border px-3 py-2 text-sm font-medium text-brand-text transition-colors hover:bg-brand-surface focus-visible:shadow-focus focus-visible:outline-none"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      {t('coach:clients.view')}
                    </Link>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-col gap-3 border-t border-brand-border-subtle pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-brand-text-secondary">
                  {t('coach:clients.pagination.page', { page, totalPages })}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1 || loading}
                  >
                    {t('coach:clients.pagination.previous')}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages || loading}
                  >
                    {t('coach:clients.pagination.next')}
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={createOpen}
        onClose={closeCreate}
        title={createdCredentials ? t('coach:clients.createdTitle') : t('coach:clients.createTitle')}
        description={createdCredentials ? t('coach:clients.createdDescription') : t('coach:clients.createDescription')}
        size="lg"
        footer={createdCredentials ? (
          <Button onClick={() => { setCreateOpen(false); setCreatedCredentials(null); setForm(emptyClientForm) }}>
            {t('common:close')}
          </Button>
        ) : (
          <>
            <Button variant="secondary" type="button" onClick={closeCreate} disabled={submitting}>{t('common:cancel')}</Button>
            <Button type="submit" form="create-client-form" loading={submitting} disabled={submitting}>{t('coach:clients.createSubmit')}</Button>
          </>
        )}
      >
        {createdCredentials ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-success-border bg-success-background px-4 py-3 text-sm text-success-text" role="status">
              {t('coach:clients.createdNotice')}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-brand-border bg-brand-background-elevated p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand-text-muted">{t('coach:clients.form.emailLabel')}</p>
                <p className="mt-1 break-all text-brand-text">{createdCredentials.email}</p>
              </div>
              <div className="rounded-lg border border-brand-border bg-brand-background-elevated p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand-text-muted">{t('coach:clients.form.tempPasswordLabel')}</p>
                <p className="mt-1 break-all font-mono text-brand-text">{createdCredentials.password}</p>
              </div>
            </div>
            <p className="text-sm text-brand-text-secondary">{t('coach:clients.createdShareNote')}</p>
            <div>
              <Link
                to={toCoachClientProfile(createdCredentials.id)}
                className="inline-flex items-center gap-2 rounded-md border border-brand-border px-3 py-2 text-sm font-medium text-brand-text hover:bg-brand-surface-muted"
                onClick={() => { setCreateOpen(false); setCreatedCredentials(null); setForm(emptyClientForm) }}
              >
                {t('phase2:subscriptions.createForClient')}
              </Link>
            </div>
          </div>
        ) : (
          <form id="create-client-form" onSubmit={onCreate} className="space-y-4" noValidate>
            {prefillFromMessage && (
              <div className="rounded-lg border border-brand-primary bg-brand-primary-subtle px-4 py-3 text-body-small text-brand-text" role="status">
                {t('coach:clients.prefillNotice')}
              </div>
            )}

            <FormSection title={t('coach:clients.form.sectionAccount')}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label={t('coach:clients.form.fullNameLabel')}
                  value={form.fullName}
                  onChange={(e) => update('fullName', e.target.value)}
                  error={formErrors.fullName}
                  required
                  maxLength={200}
                  autoComplete="name"
                  disabled={submitting}
                />
                <Input
                  label={t('coach:clients.form.emailLabel')}
                  type="email"
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  error={formErrors.email}
                  required
                  maxLength={256}
                  autoComplete="email"
                  disabled={submitting}
                />
                <Input
                  label={t('coach:clients.form.tempPasswordLabel')}
                  type="text"
                  value={form.temporaryPassword ?? ''}
                  onChange={(e) => update('temporaryPassword', e.target.value)}
                  error={formErrors.temporaryPassword}
                  helperText={t('coach:clients.form.tempPasswordHelp')}
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="off"
                  disabled={submitting}
                />
              </div>
            </FormSection>

            <FormSection title={t('coach:clients.form.sectionPersonal')}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label={t('coach:clients.form.phoneLabel')}
                  value={form.phoneNumber}
                  onChange={(e) => update('phoneNumber', e.target.value)}
                  error={formErrors.phoneNumber}
                  maxLength={30}
                  autoComplete="tel"
                  disabled={submitting}
                />
                <Input
                  label={t('coach:clients.form.dateOfBirthLabel')}
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(e) => update('dateOfBirth', e.target.value)}
                  error={formErrors.dateOfBirth}
                  disabled={submitting}
                />
                <Select
                  label={t('coach:clients.form.genderLabel')}
                  value={form.gender}
                  onChange={(e) => update('gender', e.target.value as ClientFormState['gender'])}
                  options={genderOptions}
                  error={formErrors.gender}
                  disabled={submitting}
                />
                <Input
                  label={t('coach:clients.form.heightCmLabel')}
                  type="number"
                  inputMode="decimal"
                  min={100}
                  max={250}
                  step="0.01"
                  value={form.heightCm}
                  onChange={(e) => update('heightCm', e.target.value)}
                  error={formErrors.heightCm}
                  helperText={t('coach:clients.form.heightCmHelp')}
                  disabled={submitting}
                />
              </div>
            </FormSection>

            <FormSection title={t('coach:clients.form.sectionGoals')}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label={t('coach:clients.form.primaryGoalLabel')}
                  value={form.primaryGoal}
                  onChange={(e) => update('primaryGoal', e.target.value as ClientFormState['primaryGoal'])}
                  options={goalOptions}
                  error={formErrors.primaryGoal}
                  disabled={submitting}
                />
                <Select
                  label={t('coach:clients.form.experienceLevelLabel')}
                  value={form.experienceLevel}
                  onChange={(e) => update('experienceLevel', e.target.value as ClientFormState['experienceLevel'])}
                  options={experienceOptions}
                  error={formErrors.experienceLevel}
                  disabled={submitting}
                />
                <Select
                  label={t('coach:clients.form.trainingLocationLabel')}
                  value={form.trainingLocation}
                  onChange={(e) => update('trainingLocation', e.target.value as ClientFormState['trainingLocation'])}
                  options={locationOptions}
                  error={formErrors.trainingLocation}
                  disabled={submitting}
                />
                <Input
                  label={t('coach:clients.form.trainingDaysPerWeekLabel')}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={7}
                  step={1}
                  value={form.trainingDaysPerWeek}
                  onChange={(e) => update('trainingDaysPerWeek', e.target.value)}
                  error={formErrors.trainingDaysPerWeek}
                  helperText={t('coach:clients.form.trainingDaysHelp')}
                  disabled={submitting}
                />
                <div className="sm:col-span-2">
                  <Textarea
                    label={t('coach:clients.form.goalDetailsLabel')}
                    value={form.goalDetails}
                    onChange={(e) => update('goalDetails', e.target.value)}
                    placeholder={t('coach:clients.form.goalDetailsPlaceholder')}
                    error={formErrors.goalDetails}
                    maxLength={1000}
                    rows={3}
                    disabled={submitting}
                  />
                </div>
              </div>
            </FormSection>

            <FormSection title={t('coach:clients.form.sectionHealth')}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Textarea
                    label={t('coach:clients.form.healthNotesLabel')}
                    value={form.healthNotes}
                    onChange={(e) => update('healthNotes', e.target.value)}
                    placeholder={t('coach:clients.form.healthNotesPlaceholder')}
                    error={formErrors.healthNotes}
                    maxLength={2000}
                    rows={3}
                    disabled={submitting}
                  />
                </div>
                <Input
                  label={t('coach:clients.form.whatsappNumberLabel')}
                  value={form.whatsappNumber}
                  onChange={(e) => update('whatsappNumber', e.target.value)}
                  error={formErrors.whatsappNumber}
                  maxLength={30}
                  autoComplete="tel"
                  disabled={submitting}
                />
                <Input
                  label={t('coach:clients.form.emergencyContactNameLabel')}
                  value={form.emergencyContactName}
                  onChange={(e) => update('emergencyContactName', e.target.value)}
                  error={formErrors.emergencyContactName}
                  maxLength={200}
                  disabled={submitting}
                />
                <Input
                  label={t('coach:clients.form.emergencyContactPhoneLabel')}
                  value={form.emergencyContactPhone}
                  onChange={(e) => update('emergencyContactPhone', e.target.value)}
                  error={formErrors.emergencyContactPhone}
                  maxLength={30}
                  autoComplete="tel"
                  disabled={submitting}
                />
              </div>
            </FormSection>

            <FormSection title={t('coach:clients.form.sectionCoachNotes')}>
              <Textarea
                label={t('coach:clients.form.coachNotesLabel')}
                value={form.coachNotes}
                onChange={(e) => update('coachNotes', e.target.value)}
                placeholder={t('coach:clients.form.coachNotesPlaceholder')}
                error={formErrors.coachNotes}
                maxLength={4000}
                rows={4}
                disabled={submitting}
              />
            </FormSection>

            <p className="text-xs text-brand-text-muted">{t('coach:clients.form.requiredNote')}</p>
          </form>
        )}
      </Dialog>
    </div>
  )
}
