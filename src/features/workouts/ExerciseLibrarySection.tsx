import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Archive, ExternalLink, Pencil, Plus, RefreshCw, RotateCcw, Upload } from 'lucide-react'
import {
  Badge, Button, Card, CardContent, CardHeader, Checkbox, Dialog, Dropdown,
  DropdownItem, DropdownMenu, DropdownTrigger, EmptyState, Input, Select,
  Spinner, Textarea, useToast,
} from '@/components/ui'
import { ApiError } from '@/lib/api/client'
import { apiFieldErrors, firstApiError } from '@/lib/api/fieldErrors'
import {
  bulkCreateExercises, createExercise, listExercises, setExerciseActive, updateExercise,
} from './api'
import { ExerciseFormFields } from './ExerciseFormFields'
import {
  emptyExerciseForm, exerciseFormToPayload, mapExerciseServerErrors,
  validateExerciseForm, type ExerciseFormErrors, type ExerciseFormState,
} from './exerciseForm'
import { muscleGroups, type BulkCreateExercisesResult, type Exercise, type MuscleGroup } from './types'

export function ExerciseLibrarySection() {
  const { t } = useTranslation(['phase3', 'common'])
  const toast = useToast()

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup | ''>('')
  const [includeArchived, setIncludeArchived] = useState(false)
  const [page, setPage] = useState(1)
  const [items, setItems] = useState<Exercise[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Exercise | null>(null)
  const [form, setForm] = useState<ExerciseFormState>(emptyExerciseForm)
  const [formErrors, setFormErrors] = useState<ExerciseFormErrors>({})
  const [saving, setSaving] = useState(false)

  const [confirmTarget, setConfirmTarget] = useState<Exercise | null>(null)
  const [statusBusy, setStatusBusy] = useState(false)

  const [bulkOpen, setBulkOpen] = useState(false)
  const [bulkNames, setBulkNames] = useState('')
  const [bulkMuscleGroup, setBulkMuscleGroup] = useState<MuscleGroup>('Other')
  const [bulkError, setBulkError] = useState<string | null>(null)
  const [bulkBusy, setBulkBusy] = useState(false)
  const [bulkResult, setBulkResult] = useState<BulkCreateExercisesResult | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim())
      setPage(1)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [search])

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true)
    setError(false)
    try {
      const data = await listExercises(
        { search: debouncedSearch, muscleGroup, includeArchived, page, pageSize: 20 },
        signal,
      )
      if (signal?.aborted) return
      setItems(data.items)
      setTotalPages(Math.max(1, data.totalPages))
      setTotalCount(data.totalCount)
    } catch {
      if (!signal?.aborted) setError(true)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [debouncedSearch, muscleGroup, includeArchived, page])

  useEffect(() => {
    const controller = new AbortController()
    queueMicrotask(() => { void load(controller.signal) })
    return () => controller.abort()
  }, [load])

  function openCreate() {
    setEditing(null)
    setForm(emptyExerciseForm)
    setFormErrors({})
    setFormOpen(true)
  }

  function openEdit(exercise: Exercise) {
    setEditing(exercise)
    setForm({
      name: exercise.name,
      muscleGroup: exercise.muscleGroup,
      equipment: exercise.equipment ?? '',
      instructions: exercise.instructions ?? '',
      videoUrl: exercise.videoUrl ?? '',
    })
    setFormErrors({})
    setFormOpen(true)
  }

  function updateField<K extends keyof ExerciseFormState>(key: K, value: ExerciseFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setFormErrors((prev) => ({ ...prev, [key]: undefined, form: undefined }))
  }

  async function onSave(e: FormEvent) {
    e.preventDefault()
    if (saving) return
    const nextErrors = validateExerciseForm(form, t)
    setFormErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    const payload = exerciseFormToPayload(form)
    try {
      if (editing) await updateExercise(editing.id, payload)
      else await createExercise(payload)
      setFormOpen(false)
      toast.notify({
        variant: 'success',
        message: t('phase3:library.saveSuccess'),
      })
      await load()
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        const server = mapExerciseServerErrors(err.payload)
        if (Object.keys(server).length > 0) {
          setFormErrors((prev) => ({ ...prev, ...server }))
          return
        }
      }
      toast.notify({
        variant: 'error',
        title: t('phase3:library.errorTitle'),
        message: err instanceof ApiError ? firstApiError(err.payload) ?? t('phase3:library.errorTitle') : t('phase3:library.errorTitle'),
      })
    } finally {
      setSaving(false)
    }
  }

  async function onConfirmStatus() {
    if (!confirmTarget || statusBusy) return
    setStatusBusy(true)
    try {
      await setExerciseActive(confirmTarget.id, !confirmTarget.isActive)
      setConfirmTarget(null)
      toast.notify({ variant: 'success', message: t('phase3:library.statusSuccess') })
      await load()
    } catch {
      toast.notify({ variant: 'error', message: t('phase3:library.errorTitle') })
    } finally {
      setStatusBusy(false)
    }
  }

  async function onBulkSubmit(e: FormEvent) {
    e.preventDefault()
    if (bulkBusy) return
    const names = bulkNames.split(/\r?\n/).map((x) => x.trim()).filter(Boolean)
    setBulkResult(null)
    if (names.length === 0) {
      setBulkError(t('phase3:library.bulk.emptyError'))
      return
    }
    if (names.length > 100) {
      setBulkError(t('phase3:library.bulk.maxError'))
      return
    }
    setBulkError(null)
    setBulkBusy(true)
    try {
      const result = await bulkCreateExercises(names, bulkMuscleGroup)
      setBulkResult(result)
      setBulkNames('')
      toast.notify({ variant: 'success', message: t('phase3:library.bulk.successTitle') })
      await load()
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        const server = apiFieldErrors<'names'>(err.payload)
        if (server.names) setBulkError(server.names)
      }
      if (!bulkError) {
        toast.notify({ variant: 'error', message: t('phase3:library.errorTitle') })
      }
    } finally {
      setBulkBusy(false)
    }
  }

  const muscleOptions = [
    { value: '', label: t('phase3:library.allMuscleGroups') },
    ...muscleGroups.map((value) => ({ value, label: t(`phase3:muscleGroups.${value}`) })),
  ]

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-h4 text-brand-text">{t('phase3:library.title')}</h2>
            <p className="mt-1 text-body-small text-brand-text-secondary">
              {t('phase3:library.subtitle')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => { setBulkResult(null); setBulkError(null); setBulkOpen(true) }} leadingIcon={<Upload className="size-4" />}>
              {t('phase3:library.bulkAdd')}
            </Button>
            <Button onClick={openCreate} leadingIcon={<Plus className="size-4" />}>
              {t('phase3:library.addExercise')}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              label={t('common:search')}
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('phase3:library.searchPlaceholder')}
            />
            <Select
              label={t('phase3:library.table.muscleGroup')}
              value={muscleGroup}
              onChange={(e) => { setMuscleGroup(e.target.value as MuscleGroup | ''); setPage(1) }}
              options={muscleOptions}
            />
            <div className="flex items-end pb-2">
              <Checkbox
                label={t('phase3:library.showArchived')}
                checked={includeArchived}
                onChange={(e) => { setIncludeArchived(e.target.checked); setPage(1) }}
              />
            </div>
            <div className="flex items-end justify-end pb-2">
              <span className="text-caption text-brand-text-muted">
                {t('phase3:common.exerciseCount', { count: totalCount })}
              </span>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 py-6 text-brand-text-secondary">
              <Spinner size="sm" />
              <span>{t('common:loading')}</span>
            </div>
          ) : error ? (
            <EmptyState
              icon={<RefreshCw />}
              title={t('phase3:library.loadError')}
              action={<Button variant="outline" onClick={() => void load()}>{t('common:retry')}</Button>}
            />
          ) : items.length === 0 ? (
            <EmptyState
              icon={<Plus />}
              title={t('phase3:library.emptyTitle')}
              description={t('phase3:library.emptyDesc')}
              action={<Button onClick={openCreate}>{t('phase3:library.addExercise')}</Button>}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-body-small">
                <thead>
                  <tr className="border-b border-brand-border text-brand-text-muted">
                    <th className="py-2 pe-3 text-start">{t('phase3:library.table.name')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase3:library.table.muscleGroup')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase3:library.table.equipment')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase3:library.table.video')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase3:library.table.status')}</th>
                    <th className="py-2 text-end">{t('phase3:library.table.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((exercise) => (
                    <tr key={exercise.id} className="border-b border-brand-border-subtle">
                      <td className="py-3 pe-3 font-medium text-brand-text break-words">{exercise.name}</td>
                      <td className="py-3 pe-3 text-brand-text-secondary">
                        {t(`phase3:muscleGroups.${exercise.muscleGroup}`)}
                      </td>
                      <td className="py-3 pe-3 text-brand-text-secondary">{exercise.equipment || '-'}</td>
                      <td className="py-3 pe-3">
                        {exercise.videoUrl ? (
                          <a
                            href={exercise.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${t('phase3:common.videoLink')} - ${exercise.name} (${t('phase3:common.openInNewTab')})`}
                            className="inline-flex items-center gap-1 text-brand-primary hover:underline"
                          >
                            <ExternalLink className="size-3.5" aria-hidden="true" />
                            {t('phase3:common.videoLink')}
                          </a>
                        ) : '-'}
                      </td>
                      <td className="py-3 pe-3">
                        <Badge variant={exercise.isActive ? 'success' : 'neutral'}>
                          {exercise.isActive ? t('phase3:common.active') : t('phase3:common.archived')}
                        </Badge>
                      </td>
                      <td className="py-3 text-end">
                        <Dropdown>
                          <DropdownTrigger size="sm" variant="outline" aria-label={`${t('phase3:common.actions')} - ${exercise.name}`}>
                            ...
                          </DropdownTrigger>
                          <DropdownMenu>
                            <DropdownItem icon={<Pencil className="size-4" />} onSelect={() => openEdit(exercise)}>
                              {t('common:edit')}
                            </DropdownItem>
                            <DropdownItem
                              icon={exercise.isActive ? <Archive className="size-4" /> : <RotateCcw className="size-4" />}
                              onSelect={() => setConfirmTarget(exercise)}
                            >
                              {exercise.isActive ? t('phase3:common.archive') : t('phase3:common.restore')}
                            </DropdownItem>
                          </DropdownMenu>
                        </Dropdown>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-3 border-t border-brand-border pt-3">
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                {t('common:previous')}
              </Button>
              <span className="text-caption text-brand-text-muted">{page} / {totalPages}</span>
              <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                {t('common:next')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create / edit dialog */}
      <Dialog
        open={formOpen}
        onClose={() => { if (!saving) setFormOpen(false) }}
        title={editing ? t('phase3:library.form.editTitle') : t('phase3:library.form.createTitle')}
        description={editing && !editing.isActive ? t('phase3:library.form.editingArchived') : undefined}
        size="md"
        footer={(
          <>
            <Button variant="secondary" type="button" disabled={saving} onClick={() => setFormOpen(false)}>
              {t('common:cancel')}
            </Button>
            <Button type="submit" form="exercise-form" loading={saving} disabled={saving}>
              {t('phase3:library.form.save')}
            </Button>
          </>
        )}
      >
        <form id="exercise-form" onSubmit={onSave} noValidate>
          <ExerciseFormFields
            form={form}
            errors={formErrors}
            disabled={saving}
            onChange={updateField}
          />
        </form>
      </Dialog>

      {/* Archive / restore confirmation */}
      <Dialog
        open={Boolean(confirmTarget)}
        onClose={() => { if (!statusBusy) setConfirmTarget(null) }}
        title={confirmTarget?.isActive ? t('phase3:library.archiveTitle') : t('phase3:library.restoreTitle')}
        description={confirmTarget?.isActive ? t('phase3:library.archiveDesc') : t('phase3:library.restoreDesc')}
        size="sm"
        footer={(
          <>
            <Button variant="secondary" disabled={statusBusy} onClick={() => setConfirmTarget(null)}>
              {t('common:cancel')}
            </Button>
            <Button
              variant={confirmTarget?.isActive ? 'danger' : 'primary'}
              loading={statusBusy}
              disabled={statusBusy}
              onClick={() => void onConfirmStatus()}
            >
              {confirmTarget?.isActive ? t('phase3:library.archiveConfirm') : t('phase3:library.restoreConfirm')}
            </Button>
          </>
        )}
      >
        <p className="text-body-small text-brand-text">{confirmTarget?.name}</p>
      </Dialog>

      {/* Bulk add dialog */}
      <Dialog
        open={bulkOpen}
        onClose={() => { if (!bulkBusy) setBulkOpen(false) }}
        title={t('phase3:library.bulk.title')}
        description={t('phase3:library.bulk.desc')}
        size="md"
        footer={(
          <>
            <Button variant="secondary" disabled={bulkBusy} onClick={() => setBulkOpen(false)}>
              {t('common:close')}
            </Button>
            <Button type="submit" form="bulk-exercises-form" loading={bulkBusy} disabled={bulkBusy}>
              {t('phase3:library.bulk.submit')}
            </Button>
          </>
        )}
      >
        <form id="bulk-exercises-form" onSubmit={onBulkSubmit} className="space-y-4" noValidate>
          <Textarea
            label={t('phase3:library.bulk.namesLabel')}
            value={bulkNames}
            onChange={(e) => { setBulkNames(e.target.value); setBulkError(null) }}
            placeholder={t('phase3:library.bulk.namesPlaceholder')}
            helperText={t('phase3:library.bulk.namesHelp')}
            error={bulkError ?? undefined}
            rows={8}
            disabled={bulkBusy}
          />
          <Select
            label={t('phase3:library.bulk.defaultMuscleGroup')}
            value={bulkMuscleGroup}
            onChange={(e) => setBulkMuscleGroup(e.target.value as MuscleGroup)}
            options={muscleGroups.map((value) => ({ value, label: t(`phase3:muscleGroups.${value}`) }))}
            disabled={bulkBusy}
          />
          {bulkResult && (
            <div className="rounded-lg border border-brand-border bg-brand-background-elevated p-3 text-body-small space-y-1" role="status">
              <p className="font-medium text-brand-text">{t('phase3:library.bulk.successTitle')}</p>
              <p className="text-success-text">{t('phase3:library.bulk.createdSummary', { count: bulkResult.createdCount })}</p>
              <p className="text-brand-text-secondary">{t('phase3:library.bulk.skippedSummary', { count: bulkResult.skippedCount })}</p>
              {bulkResult.createdCount === 0 && (
                <p className="text-brand-text-muted">{t('phase3:library.bulk.emptyResult')}</p>
              )}
              {bulkResult.skippedNames.length > 0 && (
                <p className="break-words text-caption text-brand-text-muted">
                  {bulkResult.skippedNames.join(' · ')}
                </p>
              )}
            </div>
          )}
        </form>
      </Dialog>
    </div>
  )
}
