import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BookOpen, RefreshCw } from 'lucide-react'
import { Button, Dialog, Spinner } from '@/components/ui'
import {
  importStarterPack, loadStarterPack, previewStarterPack,
  type ImportItemResult, type ImportProgress, type ImportReason, type ImportResult,
  type StarterPack, type StarterPackPreview,
} from './starterPack'

type StarterLibraryDialogProps = {
  readonly open: boolean
  readonly onClose: () => void
}

export function StarterLibraryDialog({ open, onClose }: StarterLibraryDialogProps) {
  const { t } = useTranslation(['phase3', 'common'])
  const [pack, setPack] = useState<StarterPack | null>(null)
  const [preview, setPreview] = useState<StarterPackPreview | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState<ImportProgress | null>(null)
  const [result, setResult] = useState<ImportResult | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError(false)
    setResult(null)
    setProgress(null)
    setPreview(null)
    try {
      const data = await loadStarterPack()
      const info = await previewStarterPack(data)
      setPack(data)
      setPreview(info)
    } catch {
      setLoadError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (open) queueMicrotask(() => { void load() })
  }, [open, load])

  function close() {
    if (busy) return
    onClose()
  }

  async function run(retry: boolean) {
    if (!pack || busy) return
    setBusy(true)
    setProgress(null)
    try {
      const next = await importStarterPack(pack, {
        retryExercises: retry ? result?.exercises.filter((x) => x.status === 'failed').map((x) => x.name) : undefined,
        retryTemplates: retry ? result?.templates.filter((x) => x.status === 'failed').map((x) => x.name) : undefined,
        onProgress: setProgress,
      })
      setResult(next)
      const refreshed = await previewStarterPack(pack)
      setPreview(refreshed)
    } finally {
      setBusy(false)
      setProgress(null)
    }
  }

  function reasonLabel(item: ImportItemResult): string {
    const reason: ImportReason = item.reason
    if (reason === 'exists') return t('phase3:starter.reasonExists')
    if (reason === 'existsArchived') return t('phase3:starter.reasonExistsArchived')
    if (reason === 'templateExists') return t('phase3:starter.reasonTemplateExists')
    if (reason === 'missingExercise') return t('phase3:starter.reasonMissingExercise', { name: item.detail ?? '' })
    if (reason === 'error') return t('phase3:starter.reasonError', { detail: item.detail ?? '' })
    return ''
  }

  function renderSummary(items: ImportItemResult[], label: string) {
    const created = items.filter((x) => x.status === 'created').length
    const skipped = items.filter((x) => x.status === 'skipped').length
    const failed = items.filter((x) => x.status === 'failed').length
    return (
      <div className="space-y-2 rounded-lg border border-brand-border bg-brand-background-elevated p-3">
        <p className="font-semibold text-brand-text">{label}</p>
        <p className="text-success-text">{t('phase3:starter.created', { count: created })}</p>
        <p className="text-brand-text-secondary">{t('phase3:starter.skipped', { count: skipped })}</p>
        {failed > 0 && <p className="text-error-text">{t('phase3:starter.failed', { count: failed })}</p>}
        <ul className="max-h-48 divide-y divide-brand-border-subtle overflow-y-auto text-caption">
          {items.map((item) => (
            <li key={item.name} className="flex flex-wrap items-center justify-between gap-2 py-1.5">
              <span className="break-words font-medium text-brand-text">{item.name}</span>
              <span className={
                item.status === 'created'
                  ? 'text-success-text'
                  : item.status === 'failed'
                    ? 'text-error-text'
                    : 'text-brand-text-muted'
              }>
                {item.status === 'created'
                  ? t('phase3:starter.statusCreated')
                  : reasonLabel(item)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  const failedCount = (result?.exercises.filter((x) => x.status === 'failed').length ?? 0)
    + (result?.templates.filter((x) => x.status === 'failed').length ?? 0)

  return (
    <Dialog
      open={open}
      onClose={close}
      title={t('phase3:starter.title')}
      description={t('phase3:starter.description')}
      size="lg"
      footer={(
        <>
          <Button type="button" variant="secondary" disabled={busy} onClick={close}>
            {result ? t('common:close') : t('common:cancel')}
          </Button>
          {failedCount > 0 && (
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => void run(true)}
              leadingIcon={<RefreshCw className="size-4" />}
            >
              {t('phase3:starter.retryFailed')}
            </Button>
          )}
          {!result && (
            <Button type="button" disabled={!preview || loading || busy} loading={busy} onClick={() => void run(false)}>
              {busy ? t('phase3:starter.importing') : t('phase3:starter.import')}
            </Button>
          )}
        </>
      )}
    >
      <div className="space-y-4" data-testid="starter-library-dialog">
        {loading ? (
          <div className="flex items-center gap-2 py-6 text-brand-text-secondary" role="status">
            <Spinner size="sm" />
            <span>{t('phase3:starter.loading')}</span>
          </div>
        ) : loadError ? (
          <div className="space-y-3" role="alert">
            <p className="text-body-small text-error-text">{t('phase3:starter.loadError')}</p>
            <Button type="button" variant="outline" onClick={() => void load()}>{t('common:retry')}</Button>
          </div>
        ) : (
          <>
            {preview && (
              <div className="space-y-2 rounded-lg border border-brand-border bg-brand-background-elevated p-4 text-body-small">
                <p className="font-semibold text-brand-text">{t('phase3:starter.previewTitle')}</p>
                <p className="text-brand-text-secondary">{t('phase3:starter.previewExercises', { count: preview.exerciseCount })}</p>
                <p className="text-brand-text-secondary">{t('phase3:starter.previewTemplates', { count: preview.templateCount })}</p>
                <p className="text-brand-text-secondary">{t('phase3:starter.previewExistingExercises', { count: preview.existingExerciseCount })}</p>
                {preview.existingArchivedExerciseCount > 0 && (
                  <p className="text-warning-text">{t('phase3:starter.previewExistingArchived', { count: preview.existingArchivedExerciseCount })}</p>
                )}
                <p className="text-brand-text-secondary">{t('phase3:starter.previewExistingTemplates', { count: preview.existingTemplateCount })}</p>
                <p className="text-brand-text-secondary">{t('phase3:starter.previewVerified', { count: preview.verifiedVideoCount })}</p>
                <p className="text-brand-text-secondary">{t('phase3:starter.previewSearchLinks', { count: preview.searchLinkCount })}</p>
                <p className="pt-1 text-caption text-brand-text-muted">{t('phase3:starter.note')}</p>
              </div>
            )}

            {busy && progress && (
              <div className="flex items-center gap-2 text-body-small text-brand-text-secondary" role="status">
                <Spinner size="sm" />
                <span>{t('phase3:starter.progress', progress)}</span>
              </div>
            )}

            {result && (
              <div className="space-y-3" role="status">
                <p className="font-semibold text-brand-text">{t('phase3:starter.summaryTitle')}</p>
                {renderSummary(result.exercises, t('phase3:common.exercises'))}
                {renderSummary(result.templates, t('phase3:common.templates'))}
              </div>
            )}
          </>
        )}
      </div>
    </Dialog>
  )
}

export function StarterLibraryIcon() {
  return <BookOpen className="size-4" aria-hidden="true" />
}
