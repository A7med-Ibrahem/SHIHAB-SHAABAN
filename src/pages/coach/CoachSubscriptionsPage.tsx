import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Archive, Edit2, Plus, RefreshCw, RotateCcw, Search, X } from 'lucide-react'
import { Badge, Button, Card, CardContent, CardHeader, Dialog, EmptyState, Input, Select, Spinner, Textarea, useToast } from '@/components/ui'
import { createPlan, getSubscriptionsSummary, listPlans, listSubscriptions, setPlanActive, updatePlan } from '@/features/subscriptions/api'
import type { PagedSubscriptions, SubscriptionPlan, SubscriptionSummary } from '@/features/subscriptions/types'
import { toCoachClientProfile } from '@/routes/routePaths'

const PAGE_SIZE = 10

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

export function CoachSubscriptionsPage() {
  const { t, i18n } = useTranslation(['common', 'phase2'])
  const locale = i18n.language.startsWith('ar') ? 'ar-EG' : 'en-US'
  const toast = useToast()

  const [summary, setSummary] = useState<SubscriptionSummary | null>(null)
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [plansLoading, setPlansLoading] = useState(true)

  const [items, setItems] = useState<PagedSubscriptions | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [paymentStatus, setPaymentStatus] = useState('')
  const [planId, setPlanId] = useState('')
  const [sort, setSort] = useState('expiringSoon')
  const [page, setPage] = useState(1)

  // plan dialog
  const [planDialogOpen, setPlanDialogOpen] = useState(false)
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null)
  const [planName, setPlanName] = useState('')
  const [planDesc, setPlanDesc] = useState('')
  const [planDays, setPlanDays] = useState('')
  const [planSaving, setPlanSaving] = useState(false)
  const [planError, setPlanError] = useState<string | null>(null)

  useEffect(() => {
    const id = window.setTimeout(() => { setPage(1); setSearch(searchInput.trim()) }, 350)
    return () => window.clearTimeout(id)
  }, [searchInput])

  const loadPlans = useCallback(async () => {
    setPlansLoading(true)
    try { setPlans(await listPlans(true)) } finally { setPlansLoading(false) }
  }, [])

  const loadSummary = useCallback(async () => {
    try { setSummary(await getSubscriptionsSummary()) } catch { /* non-blocking */ }
  }, [])

  const load = useCallback(async () => {
    setLoading(true); setError(null)
    try {
      const data = await listSubscriptions({
        search: search || undefined,
        effectiveStatus: status || undefined,
        paymentStatus: paymentStatus || undefined,
        planId: planId || undefined,
        sort,
        page,
        pageSize: PAGE_SIZE,
      })
      setItems(data)
    } catch {
      setError(t('common:errors.generic'))
    } finally {
      setLoading(false)
    }
  }, [page, paymentStatus, planId, search, sort, status, t])

  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial load triggers async fetch
  useEffect(() => { void loadPlans(); void loadSummary() }, [loadPlans, loadSummary])
  // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch depends on filters
  useEffect(() => { void load() }, [load])

  function openCreatePlan() {
    setEditingPlan(null); setPlanName(''); setPlanDesc(''); setPlanDays(''); setPlanError(null); setPlanDialogOpen(true)
  }
  function openEditPlan(p: SubscriptionPlan) {
    setEditingPlan(p); setPlanName(p.name); setPlanDesc(p.description ?? ''); setPlanDays(p.defaultDurationDays != null ? String(p.defaultDurationDays) : ''); setPlanError(null); setPlanDialogOpen(true)
  }

  async function savePlan() {
    if (!planName.trim()) { setPlanError(t('phase2:plans.name')); return }
    setPlanSaving(true); setPlanError(null)
    try {
      const payload = { name: planName.trim(), description: planDesc.trim() || null, defaultDurationDays: planDays === '' ? null : Number(planDays) }
      if (editingPlan) await updatePlan(editingPlan.id, payload)
      else await createPlan(payload)
      setPlanDialogOpen(false)
      await loadPlans()
      toast.notify({ variant: 'success', title: t('phase2:saved'), message: t('phase2:plans.name') })
    } catch (e: unknown) {
      setPlanError((e instanceof Error ? e.message : t('common:errors.generic')))
    } finally { setPlanSaving(false) }
  }

  async function togglePlan(p: SubscriptionPlan) {
    try {
      await setPlanActive(p.id, !p.isActive)
      await loadPlans()
    } catch (e: unknown) {
      toast.notify({ variant: 'error', title: t('common:errors.generic'), message: (e instanceof Error ? e.message : '') })
    }
  }

  const statusVariant = (st: string) => st === 'Active' ? 'success' : st === 'Paused' ? 'warning' : st === 'Expired' ? 'error' : 'neutral'
  const payVariant = (st: string) => st === 'Paid' ? 'success' : st === 'PartiallyPaid' ? 'warning' : st === 'Unpaid' ? 'error' : 'neutral'

  const statusOptions = [
    { value: '', label: t('phase2:subscriptions.allStatuses') },
    ...['Active','Paused','Cancelled','Expired'].map(v => ({ value: v, label: t(`phase2:subscriptions.statuses.${v}`) })),
  ]
  const paymentOptions = [
    { value: '', label: t('phase2:subscriptions.allPaymentStatuses') },
    ...['Unpaid','PartiallyPaid','Paid','NoPriceSet'].map(v => ({ value: v, label: t(`phase2:subscriptions.paymentStatuses.${v}`) })),
  ]
  const sortOptions = [
    { value: 'expiringSoon', label: t('phase2:subscriptions.expiringSoon') },
    { value: 'newest', label: t('phase2:subscriptions.newest') },
    { value: 'oldest', label: t('phase2:subscriptions.oldest') },
  ]
  const planFilterOptions = [{ value: '', label: t('phase2:subscriptions.allPlans') }, ...plans.map(p => ({ value: p.id, label: p.name }))]

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <p className="text-overline uppercase tracking-[0.14em] text-brand-primary">{t('nav.coach.subscriptions')}</p>
        <h2 className="mt-2 text-h2 text-brand-text">{t('phase2:subscriptions.title')}</h2>
      </div>

      {/* Summary */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: t('phase2:summary.active'), value: summary?.activeCount ?? 0 },
          { label: t('phase2:summary.expiring7'), value: summary?.expiringWithin7DaysCount ?? 0 },
          { label: t('phase2:summary.expired'), value: summary?.expiredCount ?? 0 },
          { label: t('phase2:summary.unpaidPartial'), value: summary?.unpaidOrPartialCount ?? 0 },
        ].map((c) => (
          <Card key={c.label}>
            <CardContent className="p-4">
              <p className="text-caption text-brand-text-muted">{c.label}</p>
              <p className="mt-2 text-h3 font-bold text-brand-text">{summary ? c.value : '—'}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Plans */}
      <Card>
        <CardHeader className="flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-h4 text-brand-text">{t('phase2:plans.title')}</h3>
            <p className="mt-1 text-body-small text-brand-text-secondary">{t('phase2:plans.subtitle')}</p>
          </div>
          <Button size="sm" onClick={openCreatePlan}><Plus className="size-4 me-2" />{t('phase2:plans.new')}</Button>
        </CardHeader>
        <CardContent>
          {plansLoading ? <div className="flex items-center gap-2 text-brand-text-secondary"><Spinner size="sm" /><span>{t('common:loading')}</span></div>
          : plans.length === 0 ? <p className="text-body-small text-brand-text-secondary">{t('phase2:plans.empty')}</p>
          : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead><tr className="border-b border-brand-border text-start text-brand-text-muted">
                  <th className="py-2 pe-3 text-start">{t('phase2:plans.name')}</th>
                  <th className="py-2 pe-3 text-start">{t('phase2:plans.duration')}</th>
                  <th className="py-2 pe-3 text-start">{t('phase2:plans.active')}</th>
                  <th className="py-2 text-start">{t('common:actions.actions')}</th>
                </tr></thead>
                <tbody>
                  {plans.map(p => (
                    <tr key={p.id} className="border-b border-brand-border/50">
                      <td className="py-2 pe-3">
                        <div className="font-medium text-brand-text">{p.name}</div>
                        {p.description && <div className="text-xs text-brand-text-muted">{p.description}</div>}
                      </td>
                      <td className="py-2 pe-3 text-brand-text-secondary">{p.defaultDurationDays ?? '-'}</td>
                      <td className="py-2 pe-3"><Badge variant={p.isActive ? 'success' : 'neutral'}>{p.isActive ? t('phase2:plans.active') : t('phase2:plans.inactive')}</Badge></td>
                      <td className="py-2">
                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" variant="outline" onClick={() => openEditPlan(p)}><Edit2 className="size-3.5 me-1" />{t('common:actions.edit')}</Button>
                          <Button size="sm" variant="outline" onClick={() => void togglePlan(p)}>
                            {p.isActive ? <><Archive className="size-3.5 me-1" />{t('phase2:plans.archive')}</> : <><RotateCcw className="size-3.5 me-1" />{t('phase2:plans.restore')}</>}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Subscriptions list */}
      <Card>
        <CardHeader>
          <h3 className="text-h4 text-brand-text">{t('phase2:subscriptions.title')}</h3>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            <div className="relative xl:col-span-2">
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-brand-text-muted" aria-hidden="true" />
              <input className="w-full rounded-md border border-brand-border bg-brand-surface py-2 ps-9 pe-9 text-sm text-brand-text" placeholder={t('phase2:subscriptions.search')} value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
              {searchInput && <button type="button" className="absolute end-3 top-1/2 -translate-y-1/2 text-brand-text-muted" onClick={() => setSearchInput('')} aria-label={t('common:actions.clear')}><X className="size-4" /></button>}
            </div>
            <Select label={t('phase2:subscriptions.status')} value={status} onChange={(e) => { setPage(1); setStatus(e.target.value) }} options={statusOptions} />
            <Select label={t('phase2:subscriptions.paymentStatus')} value={paymentStatus} onChange={(e) => { setPage(1); setPaymentStatus(e.target.value) }} options={paymentOptions} />
            <Select label={t('phase2:subscriptions.expiringSoon')} value={sort} onChange={(e) => { setPage(1); setSort(e.target.value) }} options={sortOptions} />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Select label={t('phase2:subscriptions.plan')} value={planId} onChange={(e) => { setPage(1); setPlanId(e.target.value) }} options={planFilterOptions} />
            <div className="flex items-end">
              <Button variant="outline" onClick={() => void load()}><RefreshCw className="size-4 me-2" />{t('common:actions.refresh')}</Button>
            </div>
          </div>

          {loading ? <div className="flex items-center gap-2 py-8 text-brand-text-secondary"><Spinner size="sm" /><span>{t('common:loading')}</span></div>
          : error ? <EmptyState icon={<RefreshCw />} title={t('common:errors.generic')} description={error} action={<Button variant="outline" onClick={() => void load()}>{t('common:retry')}</Button>} />
          : !items || items.items.length === 0 ? <p className="text-body-small text-brand-text-secondary py-4">{t('phase2:subscriptions.empty')}</p>
          : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead><tr className="border-b border-brand-border text-brand-text-muted">
                    <th className="py-2 pe-3 text-start">{t('phase2:subscriptions.client')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase2:subscriptions.planName')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase2:subscriptions.endDate')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase2:subscriptions.status')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase2:subscriptions.price')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase2:subscriptions.balance')}</th>
                    <th className="py-2 text-start">{t('common:actions.actions')}</th>
                  </tr></thead>
                  <tbody>
                    {items.items.map(s => (
                      <tr key={s.id} className="border-b border-brand-border/50">
                        <td className="py-2 pe-3">
                          <div className="font-medium text-brand-text">{s.clientFullName}</div>
                          <div className="text-xs text-brand-text-muted break-all">{s.clientEmail}</div>
                        </td>
                        <td className="py-2 pe-3 text-brand-text-secondary">{s.planName}</td>
                        <td className="py-2 pe-3 text-brand-text-secondary">{fmtDate(s.endDate, locale)}</td>
                        <td className="py-2 pe-3">
                          <div className="flex flex-wrap gap-1">
                            <Badge variant={statusVariant(s.effectiveStatus)}>{t(`phase2:subscriptions.statuses.${s.effectiveStatus}`)}</Badge>
                            <Badge variant={payVariant(s.paymentStatus)}>{t(`phase2:subscriptions.paymentStatuses.${s.paymentStatus}`)}</Badge>
                          </div>
                        </td>
                        <td className="py-2 pe-3 text-brand-text-secondary">{fmtMoney(s.priceEgp, locale)}</td>
                        <td className="py-2 pe-3 text-brand-text-secondary">{fmtMoney(s.balanceDue, locale)}</td>
                        <td className="py-2">
                          <Link to={toCoachClientProfile(s.clientUserId)} className="text-brand-primary hover:underline text-sm">{t('phase2:subscriptions.openProfile')}</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-brand-text-muted">{t('common:pagination.showing', { from: (items.page - 1) * items.pageSize + 1, to: Math.min(items.page * items.pageSize, items.totalCount), total: items.totalCount })}</p>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>{t('common:actions.previous')}</Button>
                  <Button size="sm" variant="outline" disabled={page >= items.totalPages} onClick={() => setPage(p => p + 1)}>{t('common:actions.next')}</Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={planDialogOpen} onClose={() => { if (!planSaving) setPlanDialogOpen(false) }} title={editingPlan ? t('phase2:plans.edit') : t('phase2:plans.new')} size="md"
        footer={<><Button variant="secondary" onClick={() => setPlanDialogOpen(false)} disabled={planSaving}>{t('common:actions.cancel')}</Button><Button onClick={() => void savePlan()} loading={planSaving} disabled={planSaving}>{t('phase2:plans.save')}</Button></>}>
        <div className="space-y-4">
          <Input label={t('phase2:plans.name')} value={planName} onChange={(e) => setPlanName(e.target.value)} required disabled={planSaving} />
          <Textarea label={t('phase2:plans.description')} value={planDesc} onChange={(e) => setPlanDesc(e.target.value)} rows={3} disabled={planSaving} />
          <Input label={t('phase2:plans.duration')} type="number" min={1} step={1} value={planDays} onChange={(e) => setPlanDays(e.target.value)} helperText={t('phase2:plans.durationHint')} disabled={planSaving} />
          {planError && <p className="text-sm text-error">{planError}</p>}
        </div>
      </Dialog>
    </div>
  )
}


