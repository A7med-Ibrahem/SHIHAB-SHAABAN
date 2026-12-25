import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Archive, Copy, Pencil, Plus, RefreshCw, RotateCcw } from 'lucide-react'
import {
  Badge, Button, Card, CardContent, CardHeader, Checkbox, Dialog, Dropdown,
  DropdownItem, DropdownMenu, DropdownTrigger, EmptyState, Input, Spinner, useToast,
} from '@/components/ui'
import { useFormatting } from '@/hooks/useFormatting'
import {
  duplicateTemplate, listTemplates, setTemplateActive,
} from './api'
import type { WorkoutTemplateListItem } from './types'
import { toWorkoutBuilder } from '@/routes/routePaths'

export function WorkoutTemplatesSection() {
  const { t } = useTranslation(['phase3', 'common'])
  const { formatDate } = useFormatting()
  const navigate = useNavigate()
  const toast = useToast()

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [includeArchived, setIncludeArchived] = useState(false)
  const [page, setPage] = useState(1)
  const [items, setItems] = useState<WorkoutTemplateListItem[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const [confirmTarget, setConfirmTarget] = useState<WorkoutTemplateListItem | null>(null)
  const [busy, setBusy] = useState(false)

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
      const data = await listTemplates({ search: debouncedSearch, includeArchived, page, pageSize: 20 }, signal)
      if (signal?.aborted) return
      setItems(data.items)
      setTotalPages(Math.max(1, data.totalPages))
      setTotalCount(data.totalCount)
    } catch {
      if (!signal?.aborted) setError(true)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [debouncedSearch, includeArchived, page])

  useEffect(() => {
    const controller = new AbortController()
    queueMicrotask(() => { void load(controller.signal) })
    return () => controller.abort()
  }, [load])

  async function onDuplicate(id: string) {
    setBusy(true)
    try {
      await duplicateTemplate(id)
      toast.notify({ variant: 'success', message: t('phase3:templates.duplicateSuccess') })
      await load()
    } catch {
      toast.notify({ variant: 'error', message: t('phase3:templates.loadError') })
    } finally {
      setBusy(false)
    }
  }

  async function onConfirmStatus() {
    if (!confirmTarget || busy) return
    setBusy(true)
    try {
      await setTemplateActive(confirmTarget.id, !confirmTarget.isActive)
      setConfirmTarget(null)
      toast.notify({ variant: 'success', message: t('phase3:library.statusSuccess') })
      await load()
    } catch {
      toast.notify({ variant: 'error', message: t('phase3:templates.loadError') })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-h4 text-brand-text">{t('phase3:templates.title')}</h2>
            <p className="mt-1 text-body-small text-brand-text-secondary">
              {t('phase3:templates.subtitle')}
            </p>
          </div>
          <Button onClick={() => navigate(toWorkoutBuilder({ mode: 'template' }))} leadingIcon={<Plus className="size-4" />}>
            {t('phase3:templates.newTemplate')}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              label={t('common:search')}
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('phase3:templates.searchPlaceholder')}
            />
            <div className="flex items-end pb-2">
              <Checkbox
                label={t('phase3:templates.showArchived')}
                checked={includeArchived}
                onChange={(e) => { setIncludeArchived(e.target.checked); setPage(1) }}
              />
            </div>
            <div className="flex items-end justify-end pb-2 sm:col-span-2">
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
              title={t('phase3:templates.loadError')}
              action={<Button variant="outline" onClick={() => void load()}>{t('common:retry')}</Button>}
            />
          ) : items.length === 0 ? (
            <EmptyState
              icon={<Plus />}
              title={t('phase3:templates.emptyTitle')}
              description={t('phase3:templates.emptyDesc')}
              action={<Button onClick={() => navigate(toWorkoutBuilder({ mode: 'template' }))}>{t('phase3:templates.newTemplate')}</Button>}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-body-small">
                <thead>
                  <tr className="border-b border-brand-border text-brand-text-muted">
                    <th className="py-2 pe-3 text-start">{t('phase3:templates.table.name')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase3:templates.table.description')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase3:templates.table.days')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase3:templates.table.exercises')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase3:templates.table.status')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase3:templates.table.updated')}</th>
                    <th className="py-2 text-end">{t('phase3:templates.table.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((template) => (
                    <tr key={template.id} className="border-b border-brand-border-subtle">
                      <td className="py-3 pe-3 font-medium text-brand-text break-words">{template.name}</td>
                      <td className="py-3 pe-3 max-w-xs text-brand-text-secondary break-words">{template.description || '-'}</td>
                      <td className="py-3 pe-3 text-brand-text-secondary">{template.dayCount}</td>
                      <td className="py-3 pe-3 text-brand-text-secondary">{template.exerciseCount}</td>
                      <td className="py-3 pe-3">
                        <Badge variant={template.isActive ? 'success' : 'neutral'}>
                          {template.isActive ? t('phase3:common.active') : t('phase3:common.archived')}
                        </Badge>
                      </td>
                      <td className="py-3 pe-3 text-brand-text-secondary whitespace-nowrap">
                        {formatDate(template.updatedAtUtc)}
                      </td>
                      <td className="py-3 text-end">
                        <Dropdown>
                          <DropdownTrigger size="sm" variant="outline" aria-label={`${t('phase3:common.actions')} - ${template.name}`}>
                            ...
                          </DropdownTrigger>
                          <DropdownMenu>
                            <DropdownItem
                              icon={<Pencil className="size-4" />}
                              onSelect={() => navigate(toWorkoutBuilder({ mode: 'template', templateId: template.id }))}
                            >
                              {t('phase3:templates.openBuilder')}
                            </DropdownItem>
                            <DropdownItem
                              icon={<Copy className="size-4" />}
                              disabled={busy}
                              onSelect={() => void onDuplicate(template.id)}
                            >
                              {t('phase3:templates.duplicate')}
                            </DropdownItem>
                            <DropdownItem
                              icon={template.isActive ? <Archive className="size-4" /> : <RotateCcw className="size-4" />}
                              onSelect={() => setConfirmTarget(template)}
                            >
                              {template.isActive ? t('phase3:common.archive') : t('phase3:common.restore')}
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

      <Dialog
        open={Boolean(confirmTarget)}
        onClose={() => { if (!busy) setConfirmTarget(null) }}
        title={confirmTarget?.isActive ? t('phase3:templates.archiveTitle') : t('phase3:templates.restoreTitle')}
        description={confirmTarget?.isActive ? t('phase3:templates.archiveDesc') : t('phase3:templates.restoreDesc')}
        size="sm"
        footer={(
          <>
            <Button variant="secondary" disabled={busy} onClick={() => setConfirmTarget(null)}>
              {t('common:cancel')}
            </Button>
            <Button
              variant={confirmTarget?.isActive ? 'danger' : 'primary'}
              loading={busy}
              disabled={busy}
              onClick={() => void onConfirmStatus()}
            >
              {confirmTarget?.isActive ? t('phase3:common.archive') : t('phase3:common.restore')}
            </Button>
          </>
        )}
      >
        <p className="text-body-small text-brand-text">{confirmTarget?.name}</p>
      </Dialog>
    </div>
  )
}
