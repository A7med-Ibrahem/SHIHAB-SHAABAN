import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CreditCard, MessageCircle, RefreshCw } from 'lucide-react'
import { Badge, Button, Card, CardContent, CardHeader, EmptyState, Spinner } from '@/components/ui'
import { getMySubscription } from '@/features/subscriptions/api'
import type { ClientSubscriptionView, ClientSubscription } from '@/features/subscriptions/types'
import { buildWhatsAppUrl } from '@/config/whatsapp'

function fmtDate(value: string | null | undefined, locale: string) {
  if (!value) return '-'
  const d = new Date(`${value}T00:00:00`)
  if (Number.isNaN(d.getTime())) return value
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' }).format(d)
}
function fmtMoney(value: number | null | undefined, locale: string) {
  if (value === null || value === undefined) return '-'
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EGP', maximumFractionDigits: 2 }).format(value)
}

function SubscriptionCard({ s, locale, t }: { s: ClientSubscription; locale: string; t: (key: string) => string }) {
  const statusVariant = (st: string): 'success' | 'warning' | 'error' | 'neutral' => (st === 'Active' ? 'success' : st === 'Paused' ? 'warning' : st === 'Expired' ? 'error' : 'neutral')
  const payVariant = (st: string): 'success' | 'warning' | 'error' | 'neutral' => (st === 'Paid' ? 'success' : st === 'PartiallyPaid' ? 'warning' : st === 'Unpaid' ? 'error' : 'neutral')
  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-h4 text-brand-text">{s.planName}</h3>
          <p className="mt-1 text-body-small text-brand-text-secondary">{fmtDate(s.startDate, locale)} - {fmtDate(s.endDate, locale)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant={statusVariant(s.effectiveStatus)}>{t(`phase2:subscriptions.statuses.${s.effectiveStatus}`)}</Badge>
          <Badge variant={payVariant(s.paymentStatus)}>{t(`phase2:subscriptions.paymentStatuses.${s.paymentStatus}`)}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-brand-border bg-brand-background-elevated/30 p-4"><dt className="text-caption text-brand-text-muted">{t('phase2:clientSubscription.plan')}</dt><dd className="mt-1 text-body font-medium text-brand-text">{s.planName}</dd></div>
          <div className="rounded-lg border border-brand-border bg-brand-background-elevated/30 p-4"><dt className="text-caption text-brand-text-muted">{t('phase2:clientSubscription.period')}</dt><dd className="mt-1 text-body font-medium text-brand-text">{fmtDate(s.startDate, locale)} - {fmtDate(s.endDate, locale)}</dd></div>
          <div className="rounded-lg border border-brand-border bg-brand-background-elevated/30 p-4"><dt className="text-caption text-brand-text-muted">{t('phase2:clientSubscription.daysRemaining')}</dt><dd className="mt-1 text-body font-medium text-brand-text">{s.daysRemaining}</dd></div>
          <div className="rounded-lg border border-brand-border bg-brand-background-elevated/30 p-4"><dt className="text-caption text-brand-text-muted">{t('phase2:clientSubscription.price')}</dt><dd className="mt-1 text-body font-medium text-brand-text">{fmtMoney(s.priceEgp, locale)}</dd></div>
          <div className="rounded-lg border border-brand-border bg-brand-background-elevated/30 p-4"><dt className="text-caption text-brand-text-muted">{t('phase2:clientSubscription.paid')}</dt><dd className="mt-1 text-body font-medium text-brand-text">{fmtMoney(s.paidTotal, locale)}</dd></div>
          <div className="rounded-lg border border-brand-border bg-brand-background-elevated/30 p-4"><dt className="text-caption text-brand-text-muted">{t('phase2:clientSubscription.balance')}</dt><dd className="mt-1 text-body font-medium text-brand-text">{fmtMoney(s.balanceDue, locale)}</dd></div>
        </dl>

        <div>
          <h4 className="text-sm font-medium text-brand-text mb-2">{t('phase2:client.payments')}</h4>
          {s.payments.length === 0 ? (
            <p className="text-body-small text-brand-text-secondary">{t('phase2:payments.empty')}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead><tr className="border-b border-brand-border text-start text-brand-text-muted">
                  <th className="py-2 pe-4 text-start font-medium">{t('phase2:payments.paidOn')}</th>
                  <th className="py-2 pe-4 text-start font-medium">{t('phase2:payments.amount')}</th>
                  <th className="py-2 pe-4 text-start font-medium">{t('phase2:payments.method')}</th>
                  <th className="py-2 text-start font-medium">{t('phase2:payments.reference')}</th>
                </tr></thead>
                <tbody>
                  {s.payments.map(p => (
                    <tr key={p.id} className="border-b border-brand-border/60">
                      <td className="py-2 pe-4 text-brand-text">{fmtDate(p.paidOn, locale)}</td>
                      <td className="py-2 pe-4 text-brand-text">{fmtMoney(p.amountEgp, locale)}</td>
                      <td className="py-2 pe-4 text-brand-text-secondary">{t(`phase2:payments.methods.${p.method}`)}</td>
                      <td className="py-2 text-brand-text-secondary">{p.reference || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export function ClientSubscriptionPage() {
  const { t, i18n } = useTranslation(['common', 'phase2'])
  const locale = i18n.language.startsWith('ar') ? 'ar-EG' : 'en-US'
  const [data, setData] = useState<ClientSubscriptionView | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    setLoading(true); setError(null)
    try { setData(await getMySubscription()) }
    catch { setError(t('common:errors.generic')) }
    finally { setLoading(false) }
  }

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try { const r = await getMySubscription(); if (!cancelled) setData(r) }
      catch { if (!cancelled) setError(t('common:errors.generic')) }
      finally { if (!cancelled) setLoading(false) }
    })()
    return () => { cancelled = true }
  }, [t])

  if (loading) return <div className="flex items-center gap-3 py-16 text-brand-text-secondary"><Spinner size="md" /><span>{t('common:loading')}</span></div>
  if (error || !data) return <Card><CardContent className="py-8"><EmptyState icon={<RefreshCw />} title={t('common:errors.generic')} description={error ?? ''} action={<Button variant="outline" onClick={() => void load()}>{t('common:retry')}</Button>} /></CardContent></Card>

  const s = data.current
  const waMsg = s
    ? (i18n.language.startsWith('ar')
      ? `مرحبًا كوتش، بسأل بخصوص اشتراكي (${s.planName}). الحالة: ${t(`phase2:subscriptions.statuses.${s.effectiveStatus}`)}. المتبقي: ${s.balanceDue ?? 0} جنيه.`
      : `Hi Coach, I'm asking about my subscription (${s.planName}). Status: ${s.effectiveStatus}. Balance due: ${s.balanceDue ?? 0} EGP.`)
    : (i18n.language.startsWith('ar') ? 'مرحبًا كوتش، حابب أسأل عن الاشتراك.' : 'Hi Coach, I would like to ask about my subscription.')

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="text-overline uppercase tracking-[0.14em] text-brand-primary">{t('nav.client.subscription')}</p>
        <h2 className="mt-2 text-h2 text-brand-text">{t('phase2:clientSubscription.title')}</h2>
      </div>

      {!s ? (
        <Card><CardContent className="py-8"><EmptyState icon={<CreditCard />} title={t('phase2:clientSubscription.noSubscription')} description="" action={<a className="inline-flex items-center gap-2 rounded-md bg-brand-primary px-4 py-2.5 text-sm font-medium text-white" href={buildWhatsAppUrl(waMsg)} target="_blank" rel="noreferrer"><MessageCircle className="size-4" />{t('phase2:clientSubscription.contactCoach')}</a>} /></CardContent></Card>
      ) : (
        <>
          {(s.effectiveStatus === 'Expired' || (s.effectiveStatus === 'Active' && s.daysRemaining <= 7)) && (
            <div className={`rounded-lg border px-4 py-3 text-sm ${s.effectiveStatus === 'Expired' ? 'border-error/40 bg-error/10 text-error' : 'border-warning/40 bg-warning/10 text-warning'}`}>
              {s.effectiveStatus === 'Expired' ? t('phase2:clientSubscription.expired') : t('phase2:clientSubscription.expiresSoon')}
            </div>
          )}

          <div className="flex justify-end">
            <a className="inline-flex items-center gap-2 rounded-md bg-[#25D366] px-4 py-2.5 text-sm font-medium text-white hover:opacity-90" href={buildWhatsAppUrl(waMsg)} target="_blank" rel="noreferrer"><MessageCircle className="size-4" />{t('phase2:clientSubscription.contactCoach')}</a>
          </div>

          <div>
            <h3 className="text-h4 text-brand-text mb-3">{t('phase2:clientSubscription.current')}</h3>
            <SubscriptionCard s={s} locale={locale} t={t} />
          </div>

          {data.history.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-h4 text-brand-text">{t('phase2:clientSubscription.history')}</h3>
              {data.history.map(h => <SubscriptionCard key={h.id} s={h} locale={locale} t={t} />)}
            </div>
          )}
        </>
      )}
    </div>
  )
}

