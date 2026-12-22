import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Download, RefreshCw, Search, X } from 'lucide-react'
import { Badge, Button, Card, CardContent, CardHeader, EmptyState, Select, Spinner } from '@/components/ui'
import { exportPaymentsCsv, listPayments } from '@/features/subscriptions/api'
import type { PagedPayments } from '@/features/subscriptions/types'

const PAGE_SIZE = 20

function fmtDate(value: string | null | undefined, locale: string) {
  if (!value) return '-'
  const d = new Date(`${value}T00:00:00`)
  if (Number.isNaN(d.getTime())) return value
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(d)
}
function fmtMoney(value: number | null | undefined, locale: string) {
  if (value === null || value === undefined) return '-'
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EGP', maximumFractionDigits: 2 }).format(value)
}

export function CoachPaymentsPage() {
  const { t, i18n } = useTranslation(['common', 'phase2'])
  const locale = i18n.language.startsWith('ar') ? 'ar-EG' : 'en-US'

  const [data, setData] = useState<PagedPayments | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [month, setMonth] = useState('')
  const [method, setMethod] = useState('')
  const [voided, setVoided] = useState('') // '' all, 'false' not voided, 'true' voided
  const [page, setPage] = useState(1)

  useEffect(() => {
    const id = window.setTimeout(() => { setPage(1); setSearch(searchInput.trim()) }, 350)
    return () => window.clearTimeout(id)
  }, [searchInput])

  const load = useCallback(async () => {
    setLoading(true); setError(null)
    try {
      const result = await listPayments({
        month: month || undefined,
        method: method || undefined,
        voided: voided === '' ? undefined : voided === 'true',
        search: search || undefined,
        page,
        pageSize: PAGE_SIZE,
      })
      setData(result)
    } catch {
      setError(t('common:errors.generic'))
    } finally {
      setLoading(false)
    }
  }, [method, month, page, search, t, voided])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const result = await listPayments({
          month: month || undefined,
          method: method || undefined,
          voided: voided === '' ? undefined : voided === 'true',
          search: search || undefined,
          page,
          pageSize: PAGE_SIZE,
        })
        if (!cancelled) { setData(result); setError(null) }
      } catch {
        if (!cancelled) setError(t('common:errors.generic'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [method, month, page, search, t, voided])

  async function onExport() {
    setExporting(true)
    try {
      await exportPaymentsCsv({
        month: month || undefined,
        method: method || undefined,
        voided: voided === '' ? undefined : voided === 'true',
        search: search || undefined,
      })
    } finally {
      setExporting(false)
    }
  }

  const methodOptions = [
    { value: '', label: t('phase2:payments.allMethods') },
    ...['Cash', 'InstaPay', 'VodafoneCash', 'BankTransfer', 'Other'].map(m => ({ value: m, label: t(`phase2:payments.methods.${m}`) })),
  ]
  const voidedOptions = [
    { value: '', label: t('phase2:payments.all') },
    { value: 'false', label: t('phase2:payments.notVoided') },
    { value: 'true', label: t('phase2:payments.voided') },
  ]

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-overline uppercase tracking-[0.14em] text-brand-primary">{t('nav.coach.payments')}</p>
          <h2 className="mt-2 text-h2 text-brand-text">{t('phase2:payments.title')}</h2>
        </div>
        <Button variant="outline" onClick={() => void onExport()} disabled={exporting}>
          <Download className="size-4 me-2" />
          {exporting ? t('common:loading') : t('phase2:payments.exportCsv')}
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card><CardContent className="p-4"><p className="text-caption text-brand-text-muted">{t('phase2:payments.total')}</p><p className="mt-2 text-h3 font-bold text-brand-text">{data ? fmtMoney(data.totalAmountEgp, locale) : '—'}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-caption text-brand-text-muted">{t('phase2:payments.count')}</p><p className="mt-2 text-h3 font-bold text-brand-text">{data ? data.totalCount : '—'}</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <h3 className="text-h4 text-brand-text">{t('phase2:payments.title')}</h3>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            <div className="relative xl:col-span-2">
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-brand-text-muted" aria-hidden="true" />
              <input className="w-full rounded-md border border-brand-border bg-brand-surface py-2 ps-9 pe-9 text-sm text-brand-text" placeholder={t('phase2:payments.search')} value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
              {searchInput && <button type="button" className="absolute end-3 top-1/2 -translate-y-1/2 text-brand-text-muted" onClick={() => setSearchInput('')} aria-label={t('common:actions.clear')}><X className="size-4" /></button>}
            </div>
            <label className="block text-sm">
              <span className="sr-only">{t('phase2:payments.month')}</span>
              <input type="month" className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-sm text-brand-text" value={month} onChange={(e) => { setPage(1); setMonth(e.target.value) }} />
            </label>
            <Select label={t('phase2:payments.method')} value={method} onChange={(e) => { setPage(1); setMethod(e.target.value) }} options={methodOptions} />
            <Select label={t('phase2:payments.status')} value={voided} onChange={(e) => { setPage(1); setVoided(e.target.value) }} options={voidedOptions} />
          </div>
          <div className="flex items-end">
            <Button variant="outline" onClick={() => void load()}><RefreshCw className="size-4 me-2" />{t('common:actions.refresh')}</Button>
          </div>

          {loading ? <div className="flex items-center gap-2 py-8 text-brand-text-secondary"><Spinner size="sm" /><span>{t('common:loading')}</span></div>
          : error ? <EmptyState icon={<RefreshCw />} title={t('common:errors.generic')} description={error} action={<Button variant="outline" onClick={() => void load()}>{t('common:retry')}</Button>} />
          : !data || data.items.length === 0 ? <p className="text-body-small text-brand-text-secondary py-4">{t('phase2:payments.empty')}</p>
          : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead><tr className="border-b border-brand-border text-brand-text-muted">
                    <th className="py-2 pe-3 text-start">{t('phase2:payments.date')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase2:payments.client')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase2:payments.plan')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase2:payments.amount')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase2:payments.method')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase2:payments.reference')}</th>
                    <th className="py-2 text-start">{t('phase2:payments.status')}</th>
                  </tr></thead>
                  <tbody>
                    {data.items.map(p => (
                      <tr key={p.id} className={`border-b border-brand-border/50 ${p.isVoided ? 'opacity-60' : ''}`}>
                        <td className="py-2 pe-3 text-brand-text-secondary">{fmtDate(p.paidOn, locale)}</td>
                        <td className="py-2 pe-3">
                          <div className="font-medium text-brand-text">{p.clientFullName}</div>
                          <div className="text-xs text-brand-text-muted break-all">{p.clientEmail}</div>
                        </td>
                        <td className="py-2 pe-3 text-brand-text-secondary">{p.planName}</td>
                        <td className="py-2 pe-3 text-brand-text">{fmtMoney(p.amountEgp, locale)}</td>
                        <td className="py-2 pe-3 text-brand-text-secondary">{t(`phase2:payments.methods.${p.method}`)}</td>
                        <td className="py-2 pe-3 text-brand-text-secondary">{p.reference || '-'}</td>
                        <td className="py-2">{p.isVoided ? <Badge variant="error">{t('phase2:payments.voided')}</Badge> : <Badge variant="success">{t('phase2:payments.recorded')}</Badge>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-brand-text-muted">{t('common:pagination.showing', { from: (data.page - 1) * data.pageSize + 1, to: Math.min(data.page * data.pageSize, data.totalCount), total: data.totalCount })}</p>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>{t('common:actions.previous')}</Button>
                  <Button size="sm" variant="outline" disabled={page >= data.totalPages} onClick={() => setPage(p => p + 1)}>{t('common:actions.next')}</Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}


