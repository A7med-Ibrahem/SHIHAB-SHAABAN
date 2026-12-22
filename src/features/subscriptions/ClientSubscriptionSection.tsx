import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MessageCircle, Plus, RefreshCw } from 'lucide-react'
import { Badge, Button, Card, CardContent, CardHeader, EmptyState, Spinner } from '@/components/ui'
import { ApiError } from '@/lib/api/client'
import { createClientSubscription, createPayment, listClientSubscriptions, listPlans, renewSubscription, updateSubscription, updateSubscriptionStatus, voidPayment } from './api'
import type { PaymentMethod, Subscription, SubscriptionPlan } from './types'
import { buildPaymentReminderMessage, buildReceiptMessage, buildRenewalMessage, buildWaMeUrl } from './whatsapp'

function fmtDate(v: string | null | undefined, locale: string) { if (!v) return '-'; const d=new Date(`${v}T00:00:00`); return Number.isNaN(d.getTime())?v:new Intl.DateTimeFormat(locale,{year:'numeric',month:'short',day:'numeric'}).format(d) }
function fmtMoney(v: number | null | undefined, locale: string) { if (v===null||v===undefined) return '-'; return new Intl.NumberFormat(locale,{style:'currency',currency:'EGP',maximumFractionDigits:2}).format(v) }

export function ClientSubscriptionSection({ clientId, clientName, clientPhone }: { clientId: string; clientName: string; clientPhone?: string | null }) {
  const { t, i18n } = useTranslation(['common', 'phase2'])
  const locale = i18n.language.startsWith('ar') ? 'ar-EG' : 'en-US'
  const [items, setItems] = useState<Subscription[]>([])
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // new subscription form
  const [showNew, setShowNew] = useState(false)
  const [planId, setPlanId] = useState('')
  const [customPlan, setCustomPlan] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [priceEgp, setPriceEgp] = useState('')
  const [notes, setNotes] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  // payment form
  const [paySubId, setPaySubId] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  const [paidOn, setPaidOn] = useState('')
  const [method, setMethod] = useState<PaymentMethod>('Cash')
  const [reference, setReference] = useState('')

  // edit form
  const [editSubId, setEditSubId] = useState<string | null>(null)
  const [editPlanId, setEditPlanId] = useState('')
  const [editCustomPlan, setEditCustomPlan] = useState('')
  const [editStartDate, setEditStartDate] = useState('')
  const [editEndDate, setEditEndDate] = useState('')
  const [editPriceEgp, setEditPriceEgp] = useState('')
  const [editNotes, setEditNotes] = useState('')
  const [editStatus, setEditStatus] = useState<'Active' | 'Paused' | 'Cancelled'>('Active')
  const [editErrors, setEditErrors] = useState<Record<string, string>>({})

  const load = useCallback(async () => {
    setLoading(true); setError(null)
    try {
      const [subs, pl] = await Promise.all([listClientSubscriptions(clientId), listPlans(true)])
      setItems(subs); setPlans(pl)
    } catch { setError(t('common:errors.generic')) }
    finally { setLoading(false) }
  }, [clientId, t])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const [subs, pl] = await Promise.all([listClientSubscriptions(clientId), listPlans(true)])
        if (!cancelled) { setItems(subs); setPlans(pl) }
      } catch { if (!cancelled) setError(t('common:errors.generic')) }
      finally { if (!cancelled) setLoading(false) }
    })()
    return () => { cancelled = true }
  }, [clientId, t])

  const activePlans = plans.filter(p => p.isActive)

  const onPickPlan = (id: string) => {
    setPlanId(id); setCustomPlan('')
    const p = plans.find(x => x.id === id)
    if (p && !startDate) {
      const today = new Date(); const iso = today.toISOString().slice(0,10); setStartDate(iso)
      if (p.defaultDurationDays) { const end = new Date(today); end.setDate(end.getDate()+p.defaultDurationDays); setEndDate(end.toISOString().slice(0,10)) }
    } else if (p?.defaultDurationDays && startDate && !endDate) {
      const d = new Date(startDate+'T00:00:00'); d.setDate(d.getDate()+p.defaultDurationDays); setEndDate(d.toISOString().slice(0,10))
    }
  }

  const submitNew = async () => {
    setFormError(null); setBusy(true)
    try {
      if (!planId && !customPlan.trim()) { setFormError(t('phase2:subscriptions.planName')); return }
      await createClientSubscription(clientId, {
        planId: planId || null,
        planName: customPlan.trim() || null,
        startDate: startDate || null,
        endDate: endDate || null,
        priceEgp: priceEgp === '' ? null : Number(priceEgp),
        notes: notes || null,
      })
      setShowNew(false); setPlanId(''); setCustomPlan(''); setStartDate(''); setEndDate(''); setPriceEgp(''); setNotes('')
      await load()
    } catch (e: unknown) { setFormError((e instanceof Error ? e.message : t('common:errors.generic'))) }
    finally { setBusy(false) }
  }

  const doStatus = async (id: string, status: 'Paused'|'Active'|'Cancelled') => {
    const msg = status === 'Cancelled' ? t('phase2:subscriptions.confirmCancel') : status === 'Paused' ? t('phase2:subscriptions.confirmPause') : t('phase2:subscriptions.confirmResume')
    if (!window.confirm(msg)) return
    setBusy(true); try { await updateSubscriptionStatus(id, status); await load() } finally { setBusy(false) }
  }

  const doRenew = async (sub: Subscription) => {
    const val = window.prompt(`${t('phase2:subscriptions.renewPriceRequired')} (${t('phase2:subscriptions.previousPrice')}: ${sub.priceEgp ?? '-'})`, sub.priceEgp != null ? String(sub.priceEgp) : '')
    if (val === null) return
    const num = Number(val)
    if (Number.isNaN(num) || num < 0) return
    setBusy(true); try { await renewSubscription(sub.id, { priceEgp: num }); await load() } finally { setBusy(false) }
  }

  const openEdit = (sub: Subscription) => {
    setEditSubId(sub.id)
    setEditPlanId(sub.planId ?? '')
    setEditCustomPlan(sub.planId ? '' : sub.planName)
    setEditStartDate(sub.startDate)
    setEditEndDate(sub.endDate)
    setEditPriceEgp(sub.priceEgp == null ? '' : String(sub.priceEgp))
    setEditNotes(sub.notes ?? '')
    setEditStatus(sub.status)
    setEditErrors({})
    setFormError(null)
  }

  const submitEdit = async () => {
    if (!editSubId) return
    const errs: Record<string, string> = {}
    if (!editPlanId && !editCustomPlan.trim()) errs.planName = t('phase2:subscriptions.planName')
    if (!editStartDate) errs.startDate = t('phase2:subscriptions.startDate')
    if (!editEndDate) errs.endDate = t('phase2:subscriptions.endDate')
    if (editStartDate && editEndDate && editEndDate < editStartDate) errs.endDate = t('phase2:subscriptions.endBeforeStart')
    if (editPriceEgp !== '' && (Number.isNaN(Number(editPriceEgp)) || Number(editPriceEgp) < 0)) errs.priceEgp = t('phase2:subscriptions.agreedPrice')
    if (Object.keys(errs).length > 0) { setEditErrors(errs); return }
    setBusy(true); setEditErrors({})
    try {
      await updateSubscription(editSubId, {
        planId: editPlanId || null,
        planName: editCustomPlan.trim() || null,
        startDate: editStartDate,
        endDate: editEndDate,
        priceEgp: editPriceEgp === '' ? null : Number(editPriceEgp),
        notes: editNotes || null,
        status: editStatus,
      })
      setEditSubId(null)
      await load()
    } catch (e: unknown) {
      if (e instanceof ApiError && e.payload?.errors) {
        const mapped: Record<string, string> = {}
        for (const [k, v] of Object.entries(e.payload.errors)) mapped[k] = Array.isArray(v) ? (v[0] ?? '') : String(v)
        setEditErrors(mapped)
      } else {
        setEditErrors({ form: e instanceof Error ? e.message : t('common:errors.generic') })
      }
    } finally { setBusy(false) }
  }

  const submitPayment = async () => {
    if (!paySubId) return
    setBusy(true); setFormError(null)
    try {
      await createPayment(paySubId, { amountEgp: Number(amount), paidOn, method, reference: reference || null, notes: null })
      setPaySubId(null); setAmount(''); setPaidOn(''); setReference(''); setMethod('Cash')
      await load()
    } catch (e: unknown) { setFormError((e instanceof Error ? e.message : t('common:errors.generic'))) }
    finally { setBusy(false) }
  }

  const doVoid = async (paymentId: string) => {
    const reason = window.prompt(t('phase2:payments.voidReason'))
    if (!reason || reason.trim().length < 2) return
    setBusy(true); try { await voidPayment(paymentId, reason.trim()); await load() } finally { setBusy(false) }
  }

  const statusVariant = (st: string): 'success' | 'warning' | 'error' | 'neutral' => st === 'Active' ? 'success' : st === 'Paused' ? 'warning' : st === 'Expired' ? 'error' : 'neutral'
  const payVariant = (st: string): 'success' | 'warning' | 'error' | 'neutral' => st === 'Paid' ? 'success' : st === 'PartiallyPaid' ? 'warning' : st === 'Unpaid' ? 'error' : 'neutral'

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-h4 text-brand-text">{t('phase2:subscriptions.title')}</h3>
          <p className="mt-1 text-body-small text-brand-text-secondary">{clientName}</p>
        </div>
        <Button variant="outline" onClick={() => { setShowNew(v=>!v); if(!startDate) setStartDate(new Date().toISOString().slice(0,10)) }}><Plus className="size-4 me-2" />{t('phase2:subscriptions.new')}</Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? <div className="flex items-center gap-2 text-brand-text-secondary"><Spinner size="sm" /><span>{t('common:loading')}</span></div>
        : error ? <EmptyState icon={<RefreshCw />} title={t('common:errors.generic')} description={error} action={<Button variant="outline" onClick={() => void load()}>{t('common:retry')}</Button>} />
        : (
          <>
            {showNew && (
              <div className="rounded-lg border border-brand-border bg-brand-background-elevated/30 p-4 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-sm"><span className="mb-1 block text-brand-text-muted">{t('phase2:subscriptions.choosePlan')}</span>
                    <select className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-brand-text" value={planId} onChange={e => onPickPlan(e.target.value)}>
                      <option value="">{t('phase2:subscriptions.customPlan')}</option>
                      {activePlans.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </label>
                  {!planId && <label className="block text-sm"><span className="mb-1 block text-brand-text-muted">{t('phase2:subscriptions.customPlan')}</span><input className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-brand-text" value={customPlan} onChange={e=>setCustomPlan(e.target.value)} /></label>}
                  <label className="block text-sm"><span className="mb-1 block text-brand-text-muted">{t('phase2:subscriptions.startDate')}</span><input type="date" className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-brand-text" value={startDate} onChange={e=>setStartDate(e.target.value)} /></label>
                  <label className="block text-sm"><span className="mb-1 block text-brand-text-muted">{t('phase2:subscriptions.endDate')}</span><input type="date" className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-brand-text" value={endDate} onChange={e=>setEndDate(e.target.value)} /></label>
                  <label className="block text-sm sm:col-span-2"><span className="mb-1 block text-brand-text-muted">{t('phase2:subscriptions.agreedPrice')}</span><input type="number" min="0" step="0.01" className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-brand-text" value={priceEgp} onChange={e=>setPriceEgp(e.target.value)} placeholder="0.00" /><span className="mt-1 block text-xs text-brand-text-muted">{t('phase2:subscriptions.agreedPriceHint')}</span>{priceEgp==='' && <span className="mt-1 block text-xs text-warning">{t('phase2:subscriptions.noPriceWarning')}</span>}</label>
                  <label className="block text-sm sm:col-span-2"><span className="mb-1 block text-brand-text-muted">{t('phase2:subscriptions.notes')}</span><textarea className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-brand-text" value={notes} onChange={e=>setNotes(e.target.value)} rows={2} /></label>
                </div>
                {formError && <p className="text-sm text-error">{formError}</p>}
                <div className="flex gap-2"><Button onClick={() => void submitNew()} disabled={busy}>{t('phase2:subscriptions.save')}</Button><Button variant="outline" onClick={()=>setShowNew(false)}>{t('common:actions.cancel')}</Button></div>
              </div>
            )}

            {items.length === 0 ? <p className="text-body-small text-brand-text-secondary">{t('phase2:subscriptions.noSubscription')}</p> : (
              <div className="space-y-4">
                {items.map(sub => (
                  <div key={sub.id} className="rounded-lg border border-brand-border p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-brand-text">{sub.planName}</span>
                          <Badge variant={statusVariant(sub.effectiveStatus)}>{t(`phase2:subscriptions.statuses.${sub.effectiveStatus}`)}</Badge>
                          <Badge variant={payVariant(sub.paymentStatus)}>{t(`phase2:subscriptions.paymentStatuses.${sub.paymentStatus}`)}</Badge>
                        </div>
                        <p className="mt-1 text-sm text-brand-text-secondary">{fmtDate(sub.startDate, locale)} — {fmtDate(sub.endDate, locale)} · {t('phase2:subscriptions.daysRemaining')}: {sub.daysRemaining}</p>
                        <p className="mt-1 text-sm text-brand-text-secondary">{t('phase2:subscriptions.price')}: {fmtMoney(sub.priceEgp, locale)} · {t('phase2:subscriptions.paid')}: {fmtMoney(sub.paidTotal, locale)} · {t('phase2:subscriptions.balance')}: {fmtMoney(sub.balanceDue, locale)}</p>
                        {sub.notes && <p className="mt-1 text-xs text-brand-text-muted">{t('phase2:subscriptions.notes')}: {sub.notes}</p>}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="outline" onClick={() => openEdit(sub)}>{t('phase2:subscriptions.edit')}</Button>
                        {sub.status !== 'Cancelled' && sub.status !== 'Paused' && <Button size="sm" variant="outline" onClick={() => void doStatus(sub.id,'Paused')}>{t('phase2:subscriptions.pause')}</Button>}
                        {sub.status === 'Paused' && <Button size="sm" variant="outline" onClick={() => void doStatus(sub.id,'Active')}>{t('phase2:subscriptions.resume')}</Button>}
                        {sub.status !== 'Cancelled' && <Button size="sm" variant="outline" onClick={() => void doStatus(sub.id,'Cancelled')}>{t('phase2:subscriptions.cancel')}</Button>}
                        <Button size="sm" variant="outline" onClick={() => void doRenew(sub)}>{t('phase2:subscriptions.renew')}</Button>
                        {sub.status !== 'Cancelled' && <Button size="sm" onClick={() => { setPaySubId(sub.id); setPaidOn(new Date().toISOString().slice(0,10)) }}>{t('phase2:subscriptions.recordPayment')}</Button>}
                        {(() => {
                          const lang = i18n.language.startsWith('ar') ? 'ar' : 'en'
                          const reminder = buildWaMeUrl(clientPhone, buildPaymentReminderMessage({ clientName, planName: sub.planName, amountDue: sub.balanceDue, locale: lang }))
                          const renewal = buildWaMeUrl(clientPhone, buildRenewalMessage({ clientName, planName: sub.planName, endDate: sub.endDate, locale: lang }))
                          return (
                            <>
                              {reminder && <a className="inline-flex items-center gap-1 rounded-md border border-brand-border px-2 py-1 text-xs text-brand-text hover:bg-brand-surface-muted" href={reminder} target="_blank" rel="noreferrer"><MessageCircle className="size-3.5" />{t('phase2:whatsapp.reminder')}</a>}
                              {renewal && <a className="inline-flex items-center gap-1 rounded-md border border-brand-border px-2 py-1 text-xs text-brand-text hover:bg-brand-surface-muted" href={renewal} target="_blank" rel="noreferrer"><MessageCircle className="size-3.5" />{t('phase2:whatsapp.renewal')}</a>}
                            </>
                          )
                        })()}
                      </div>
                    </div>

                    {editSubId === sub.id && (
                      <div className="rounded-md border border-brand-border bg-brand-background-elevated/30 p-3 space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <label className="block text-sm"><span className="mb-1 block text-brand-text-muted">{t('phase2:subscriptions.choosePlan')}</span>
                            <select className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-brand-text" value={editPlanId} onChange={e => { setEditPlanId(e.target.value); if (e.target.value) setEditCustomPlan('') }}>
                              <option value="">{t('phase2:subscriptions.customPlan')}</option>
                              {plans.map(p => <option key={p.id} value={p.id}>{p.name}{!p.isActive ? ` (${t('phase2:plans.inactive')})` : ''}</option>)}
                            </select>
                            {editErrors.planId && <span className="mt-1 block text-xs text-error">{editErrors.planId}</span>}
                          </label>
                          {!editPlanId && <label className="block text-sm"><span className="mb-1 block text-brand-text-muted">{t('phase2:subscriptions.customPlan')}</span><input className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-brand-text" value={editCustomPlan} onChange={e=>setEditCustomPlan(e.target.value)} />{(editErrors.planName || editErrors.PlanName) && <span className="mt-1 block text-xs text-error">{editErrors.planName || editErrors.PlanName}</span>}</label>}
                          <label className="block text-sm"><span className="mb-1 block text-brand-text-muted">{t('phase2:subscriptions.startDate')}</span><input type="date" className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-brand-text" value={editStartDate} onChange={e=>setEditStartDate(e.target.value)} />{(editErrors.startDate || editErrors.StartDate) && <span className="mt-1 block text-xs text-error">{editErrors.startDate || editErrors.StartDate}</span>}</label>
                          <label className="block text-sm"><span className="mb-1 block text-brand-text-muted">{t('phase2:subscriptions.endDate')}</span><input type="date" className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-brand-text" value={editEndDate} onChange={e=>setEditEndDate(e.target.value)} />{(editErrors.endDate || editErrors.EndDate || editErrors.dateRange) && <span className="mt-1 block text-xs text-error">{editErrors.endDate || editErrors.EndDate || editErrors.dateRange}</span>}</label>
                          <label className="block text-sm"><span className="mb-1 block text-brand-text-muted">{t('phase2:subscriptions.agreedPrice')}</span><input type="number" min="0" step="0.01" className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-brand-text" value={editPriceEgp} onChange={e=>setEditPriceEgp(e.target.value)} />{(editErrors.priceEgp || editErrors.PriceEgp) && <span className="mt-1 block text-xs text-error">{editErrors.priceEgp || editErrors.PriceEgp}</span>}<span className="mt-1 block text-xs text-brand-text-muted">{t('phase2:subscriptions.agreedPriceHint')}</span>{editPriceEgp==='' && <span className="mt-1 block text-xs text-warning">{t('phase2:subscriptions.noPriceWarning')}</span>}</label>
                          <label className="block text-sm"><span className="mb-1 block text-brand-text-muted">{t('phase2:subscriptions.status')}</span>
                            <select className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-brand-text" value={editStatus} onChange={e=>setEditStatus(e.target.value as 'Active'|'Paused'|'Cancelled')}>
                              {(['Active','Paused','Cancelled'] as const).map(st => <option key={st} value={st}>{t(`phase2:subscriptions.statuses.${st}`)}</option>)}
                            </select>
                          </label>
                          <label className="block text-sm sm:col-span-2"><span className="mb-1 block text-brand-text-muted">{t('phase2:subscriptions.notes')}</span><textarea className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-brand-text" value={editNotes} onChange={e=>setEditNotes(e.target.value)} rows={2} />{(editErrors.notes || editErrors.Notes) && <span className="mt-1 block text-xs text-error">{editErrors.notes || editErrors.Notes}</span>}</label>
                        </div>
                        {editErrors.form && <p className="text-sm text-error">{editErrors.form}</p>}
                        <div className="flex gap-2"><Button size="sm" onClick={() => void submitEdit()} disabled={busy}>{t('phase2:subscriptions.save')}</Button><Button size="sm" variant="outline" onClick={()=>setEditSubId(null)}>{t('common:actions.cancel')}</Button></div>
                      </div>
                    )}

                    {paySubId === sub.id && (
                      <div className="rounded-md border border-brand-border bg-brand-background-elevated/30 p-3 space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <label className="block text-sm"><span className="mb-1 block text-brand-text-muted">{t('phase2:payments.amount')}</span><input type="number" min="0.01" step="0.01" className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-brand-text" value={amount} onChange={e=>setAmount(e.target.value)} /></label>
                          <label className="block text-sm"><span className="mb-1 block text-brand-text-muted">{t('phase2:payments.paidOn')}</span><input type="date" className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-brand-text" value={paidOn} onChange={e=>setPaidOn(e.target.value)} /></label>
                          <label className="block text-sm"><span className="mb-1 block text-brand-text-muted">{t('phase2:payments.method')}</span>
                            <select className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-brand-text" value={method} onChange={e=>setMethod(e.target.value as PaymentMethod)}>
                              {(['Cash','InstaPay','VodafoneCash','BankTransfer','Other'] as PaymentMethod[]).map(m => <option key={m} value={m}>{t(`phase2:payments.methods.${m}`)}</option>)}
                            </select>
                          </label>
                          <label className="block text-sm"><span className="mb-1 block text-brand-text-muted">{t('phase2:payments.reference')}</span><input className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-brand-text" value={reference} onChange={e=>setReference(e.target.value)} /></label>
                        </div>
                        {formError && <p className="text-sm text-error">{formError}</p>}
                        <div className="flex gap-2"><Button size="sm" onClick={() => void submitPayment()} disabled={busy}>{t('common:actions.save')}</Button><Button size="sm" variant="outline" onClick={()=>setPaySubId(null)}>{t('common:actions.cancel')}</Button></div>
                      </div>
                    )}

                    {sub.payments.length > 0 && (
                      <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                          <thead><tr className="border-b border-brand-border text-brand-text-muted"><th className="py-1 pe-3 text-start">{t('phase2:payments.paidOn')}</th><th className="py-1 pe-3 text-start">{t('phase2:payments.amount')}</th><th className="py-1 pe-3 text-start">{t('phase2:payments.method')}</th><th className="py-1 pe-3 text-start">{t('phase2:payments.reference')}</th><th className="py-1 text-start">{t('phase2:payments.voided')}</th></tr></thead>
                          <tbody>{sub.payments.map(p => {
                            const lang = i18n.language.startsWith('ar') ? 'ar' : 'en'
                            const receipt = !p.isVoided ? buildWaMeUrl(clientPhone, buildReceiptMessage({ clientName, planName: sub.planName, amount: p.amountEgp, paidOn: p.paidOn, locale: lang })) : null
                            return (
                            <tr key={p.id} className={`border-b border-brand-border/50 ${p.isVoided ? 'opacity-60' : ''}`}>
                              <td className="py-1 pe-3">{fmtDate(p.paidOn, locale)}</td>
                              <td className="py-1 pe-3">{fmtMoney(p.amountEgp, locale)}</td>
                              <td className="py-1 pe-3">{t(`phase2:payments.methods.${p.method}`)}</td>
                              <td className="py-1 pe-3">{p.reference || '-'}</td>
                              <td className="py-1">
                                <div className="flex flex-wrap gap-2 items-center">
                                  {p.isVoided ? <span className="text-error">{t('phase2:payments.voided')}</span> : <button className="text-xs text-brand-primary underline" onClick={() => void doVoid(p.id)}>{t('phase2:payments.void')}</button>}
                                  {receipt && <a className="text-xs text-brand-primary underline" href={receipt} target="_blank" rel="noreferrer">{t('phase2:whatsapp.receipt')}</a>}
                                </div>
                              </td>
                            </tr>
                          )})}</tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}


