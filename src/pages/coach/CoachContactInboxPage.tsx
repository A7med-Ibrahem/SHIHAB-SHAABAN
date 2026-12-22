import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Archive, CheckCheck, Eye, Mail, MessageCircle, MessageSquare, RefreshCw, Search, UserPlus, X } from 'lucide-react'
import { Badge, Button, Card, CardContent, CardHeader, EmptyState, Spinner } from '@/components/ui'
import { apiRequest } from '@/lib/api/client'
import { routePaths } from '@/routes/routePaths'
import { cx } from '@/components/ui/shared/cx'
import { buildWaMeUrl } from '@/features/subscriptions/whatsapp'

type MessageStatus = 'New' | 'Read' | 'Replied' | 'Archived'

type ContactMessage = {
  id: string
  fullName: string
  email: string
  phoneNumber?: string | null
  subject: string
  message: string
  status: MessageStatus
  createdAtUtc: string
}

type PagedResult<T> = {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

type Summary = { total: number; new: number; read: number; replied: number; archived: number }

const PAGE_SIZE = 10

function statusVariant(status: MessageStatus): 'brand' | 'neutral' | 'success' | 'warning' {
  switch (status) {
    case 'New': return 'brand'
    case 'Read': return 'neutral'
    case 'Replied': return 'success'
    case 'Archived': return 'warning'
    default: return 'neutral'
  }
}

export function CoachContactInboxPage() {
  const { t, i18n } = useTranslation(['coach', 'common', 'phase2'])
  const navigate = useNavigate()
  const [items, setItems] = useState<ContactMessage[]>([])
  const [summary, setSummary] = useState<Summary | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | MessageStatus>('all')
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest')
  const [page, setPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [selected, setSelected] = useState<ContactMessage | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [updating, setUpdating] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  // Debounce search input
  useEffect(() => {
    const id = window.setTimeout(() => {
      setPage(1)
      setSearch(searchInput.trim())
    }, 350)
    return () => window.clearTimeout(id)
  }, [searchInput])

  const loadSummary = useCallback(async () => {
    // Defer state writes so effect-driven loads cannot cause cascading renders.
    await Promise.resolve()
    try {
      const data = await apiRequest<Summary>('/api/v1/contact-messages/summary')
      setSummary(data)
    } catch {
      // Keep existing summary if refresh fails.
    }
  }, [])

  const loadMessages = useCallback(async (opts?: { silent?: boolean }) => {
    // Defer state writes so effect-driven loads cannot cause cascading renders.
    await Promise.resolve()
    if (opts?.silent) setRefreshing(true)
    else setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (statusFilter !== 'all') params.set('status', statusFilter)
      if (search) params.set('search', search)
      params.set('sort', sort)
      params.set('page', String(page))
      params.set('pageSize', String(PAGE_SIZE))
      const data = await apiRequest<PagedResult<ContactMessage>>(`/api/v1/contact-messages?${params.toString()}`)
      setItems(data.items)
      setTotalCount(data.totalCount)
      setTotalPages(data.totalPages)
      if (page > data.totalPages && data.totalPages > 0) setPage(data.totalPages)
    } catch {
      setError(t('coach:inbox.loadError'))
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [page, search, sort, statusFilter, t])

  useEffect(() => {
    // Data loads intentionally start after mount; defer to avoid cascading renders.
    queueMicrotask(() => { void loadMessages() })
  }, [loadMessages])

  useEffect(() => {
    queueMicrotask(() => { void loadSummary() })
  }, [loadSummary])

  const loadDetail = useCallback(async (id: string) => {
    setSelectedId(id)
    setDetailLoading(true)
    setDetailError(null)
    try {
      const data = await apiRequest<ContactMessage>(`/api/v1/contact-messages/${id}`)
      setSelected(data)
    } catch {
      setDetailError(t('coach:inbox.loadDetailError'))
      setSelected(null)
    } finally {
      setDetailLoading(false)
    }
  }, [t])

  async function updateStatus(nextStatus: MessageStatus) {
    if (!selected || updating) return
    setUpdating(true)
    setNotice(null)
    try {
      const updated = await apiRequest<ContactMessage>(`/api/v1/contact-messages/${selected.id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      })
      setSelected(updated)
      setItems((prev) => prev.map((m) => (m.id === updated.id ? { ...m, status: updated.status } : m)))
      await Promise.all([loadSummary(), loadMessages({ silent: true })])
      setNotice(t('coach:inbox.updateSuccess'))
    } catch {
      setNotice(t('coach:inbox.updateError'))
    } finally {
      setUpdating(false)
    }
  }

  function createClientFromMessage(message: ContactMessage) {
    const params = new URLSearchParams()
    if (message.fullName) params.set('fullName', message.fullName)
    if (message.email) params.set('email', message.email)
    if (message.phoneNumber) params.set('phoneNumber', message.phoneNumber)
    const query = params.toString()
    navigate(query ? `${routePaths.coach.clients}?${query}` : routePaths.coach.clients)
  }

  const summaryCards = [
    { key: 'total', label: t('coach:inbox.summary.total'), value: summary?.total ?? 0 },
    { key: 'new', label: t('coach:inbox.summary.new'), value: summary?.new ?? 0 },
    { key: 'read', label: t('coach:inbox.summary.read'), value: summary?.read ?? 0 },
    { key: 'replied', label: t('coach:inbox.summary.replied'), value: summary?.replied ?? 0 },
    { key: 'archived', label: t('coach:inbox.summary.archived'), value: summary?.archived ?? 0 },
  ] as const

  const filters: Array<{ key: 'all' | MessageStatus; label: string }> = [
    { key: 'all', label: t('coach:inbox.filters.all') },
    { key: 'New', label: t('coach:inbox.filters.new') },
    { key: 'Read', label: t('coach:inbox.filters.read') },
    { key: 'Replied', label: t('coach:inbox.filters.replied') },
    { key: 'Archived', label: t('coach:inbox.filters.archived') },
  ]

  const formatDate = (iso: string) => {
    const d = new Date(iso)
    return new Intl.DateTimeFormat(i18n.language === 'ar' ? 'ar-EG' : 'en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(d)
  }

  const from = totalCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const to = Math.min(page * PAGE_SIZE, totalCount)

  const emptyState = useMemo(() => {
    if (search) return { title: t('coach:inbox.emptySearchTitle'), desc: t('coach:inbox.emptySearchDesc') }
    if (statusFilter !== 'all') return { title: t('coach:inbox.emptyFilterTitle'), desc: t('coach:inbox.emptyFilterDesc') }
    return { title: t('coach:inbox.emptyAllTitle'), desc: t('coach:inbox.emptyAllDesc') }
  }, [search, statusFilter, t])

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-overline uppercase tracking-[0.14em] text-brand-primary">{t('coach:workspace')}</p>
          <h2 className="mt-2 text-h2 text-brand-text">{t('coach:inbox.title')}</h2>
          <p className="mt-2 text-body text-brand-text-secondary">{t('coach:inbox.description')}</p>
        </div>
        <Button
          variant="secondary"
          onClick={() => { void loadMessages({ silent: true }); void loadSummary() }}
          disabled={refreshing}
          leadingIcon={<RefreshCw className={cx('size-4', refreshing && 'animate-spin')} />}
        >
          {t('coach:inbox.refresh')}
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {summaryCards.map((card) => (
          <div key={card.key} className="rounded-lg border border-brand-border bg-brand-surface p-4">
            <p className="text-caption text-brand-text-muted">{card.label}</p>
            <p className="mt-2 text-h3 font-bold text-brand-text">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card className="min-w-0">
          <CardHeader className="space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-md">
                <Search className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-brand-text-muted" aria-hidden="true" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={t('coach:inbox.searchPlaceholder')}
                  className="h-10 w-full rounded-md border border-brand-border bg-brand-background-elevated ps-9 pe-9 text-body text-brand-text placeholder:text-brand-text-muted focus-visible:shadow-focus focus-visible:outline-none"
                  aria-label={t('common:search')}
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => { setSearchInput(''); setSearch(''); setPage(1) }}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-brand-text-muted hover:text-brand-text"
                    aria-label={t('coach:inbox.clearSearch')}
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <label className="text-caption text-brand-text-muted" htmlFor="inbox-sort">{t('coach:inbox.sort.label')}</label>
                <select
                  id="inbox-sort"
                  value={sort}
                  onChange={(e) => { setSort(e.target.value as 'newest' | 'oldest'); setPage(1) }}
                  className="h-10 rounded-md border border-brand-border bg-brand-background-elevated px-3 text-body text-brand-text focus-visible:shadow-focus focus-visible:outline-none"
                >
                  <option value="newest">{t('coach:inbox.sort.newest')}</option>
                  <option value="oldest">{t('coach:inbox.sort.oldest')}</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('coach:inbox.filters.all')}>
              {filters.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === f.key}
                  onClick={() => { setStatusFilter(f.key); setPage(1) }}
                  className={cx(
                    'rounded-full border px-3 py-1.5 text-caption font-medium transition-colors',
                    statusFilter === f.key
                      ? 'border-brand-primary bg-brand-primary-subtle text-brand-text'
                      : 'border-brand-border text-brand-text-secondary hover:bg-brand-surface-muted hover:text-brand-text'
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </CardHeader>

          <CardContent>
            {loading ? (
              <div className="flex items-center gap-3 py-10 text-brand-text-secondary">
                <Spinner size="sm" />
                <span>{t('coach:inbox.loading')}</span>
              </div>
            ) : error ? (
              <EmptyState
                icon={<Mail />}
                title={t('coach:inbox.loadError')}
                description={error}
                action={<Button variant="secondary" onClick={() => void loadMessages()}>{t('coach:inbox.retry')}</Button>}
              />
            ) : items.length === 0 ? (
              <EmptyState icon={<MessageSquare />} title={emptyState.title} description={emptyState.desc} />
            ) : (
              <div className="space-y-3">
                {items.map((msg) => (
                  <button
                    key={msg.id}
                    type="button"
                    onClick={() => void loadDetail(msg.id)}
                    className={cx(
                      'w-full rounded-lg border p-4 text-start transition-colors focus-visible:shadow-focus focus-visible:outline-none',
                      selectedId === msg.id ? 'border-brand-primary bg-brand-primary-subtle/30' : 'border-brand-border bg-brand-background-elevated/30 hover:bg-brand-surface-muted'
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-label font-semibold text-brand-text">{msg.fullName}</p>
                          {msg.status === 'New' && <span className="size-2 rounded-full bg-brand-primary" aria-hidden="true" />}
                        </div>
                        <p className="truncate text-caption text-brand-text-muted">{msg.email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={statusVariant(msg.status)}>{t(`coach:inbox.status.${msg.status}`)}</Badge>
                      </div>
                    </div>
                    <p className="mt-2 truncate text-body-small font-medium text-brand-text">{msg.subject}</p>
                    <p className="mt-1 line-clamp-2 text-body-small text-brand-text-secondary">{msg.message}</p>
                    <p className="mt-3 text-caption text-brand-text-muted">{formatDate(msg.createdAtUtc)}</p>
                  </button>
                ))}

                <div className="flex flex-col gap-3 border-t border-brand-border-subtle pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-caption text-brand-text-muted">
                    {t('coach:inbox.pagination.showing', { from, to, total: totalCount })}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                      {t('coach:inbox.pagination.previous')}
                    </Button>
                    <span className="text-caption text-brand-text-secondary">
                      {t('coach:inbox.pagination.page', { page, totalPages })}
                    </span>
                    <Button variant="ghost" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
                      {t('coach:inbox.pagination.next')}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <h3 className="text-h4">{t('coach:inbox.detailTitle')}</h3>
          </CardHeader>
          <CardContent>
            {!selectedId ? (
              <div className="py-8 text-center text-body-small text-brand-text-secondary">
                {t('coach:inbox.open')}
              </div>
            ) : detailLoading ? (
              <div className="flex items-center gap-3 py-8 text-brand-text-secondary">
                <Spinner size="sm" />
                <span>{t('common:loading')}</span>
              </div>
            ) : detailError || !selected ? (
              <EmptyState icon={<Mail />} title={t('coach:inbox.loadDetailError')} description={detailError ?? undefined} />
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={statusVariant(selected.status)}>{t(`coach:inbox.status.${selected.status}`)}</Badge>
                  <span className="text-caption text-brand-text-muted">{formatDate(selected.createdAtUtc)}</span>
                </div>

                <div className="space-y-3 rounded-lg border border-brand-border bg-brand-background-elevated/30 p-4">
                  <div>
                    <p className="text-caption text-brand-text-muted">{t('coach:inbox.from')}</p>
                    <p className="text-body text-brand-text">{selected.fullName}</p>
                  </div>
                  <div>
                    <p className="text-caption text-brand-text-muted">{t('coach:inbox.email')}</p>
                    <a className="text-body text-brand-primary hover:underline break-all" href={`mailto:${selected.email}`}>{selected.email}</a>
                  </div>
                  <div>
                    <p className="text-caption text-brand-text-muted">{t('coach:inbox.phone')}</p>
                    <p className="text-body text-brand-text">{selected.phoneNumber || '—'}</p>
                  </div>
                  <div>
                    <p className="text-caption text-brand-text-muted">{t('coach:inbox.subject')}</p>
                    <p className="text-body font-medium text-brand-text">{selected.subject}</p>
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-caption text-brand-text-muted">{t('coach:inbox.message')}</p>
                  <div className="whitespace-pre-wrap rounded-lg border border-brand-border bg-brand-background-elevated/30 p-4 text-body-small text-brand-text-secondary">
                    {selected.message}
                  </div>
                </div>

                {notice && (
                  <p className={cx('text-body-small', notice === t('coach:inbox.updateError') ? 'text-error-text' : 'text-success')} role="status">
                    {notice}
                  </p>
                )}

                <div className="space-y-2 border-t border-brand-border-subtle pt-4">
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => createClientFromMessage(selected)} leadingIcon={<UserPlus className="size-4" />}>
                      {t('coach:inbox.createClient')}
                    </Button>
                    {(() => {
                      const wa = buildWaMeUrl(selected.phoneNumber, i18n.language.startsWith('ar')
                        ? `مرحبا ${selected.fullName}، معاك كوتش شهاب شعبان بخصوص رسالتك.`
                        : `Hi ${selected.fullName}, this is Coach Shihab Shaaban regarding your message.`)
                      return wa ? (
                        <a className="inline-flex items-center gap-2 rounded-md border border-brand-border px-3 py-2 text-sm font-medium text-brand-text hover:bg-brand-surface-muted" href={wa} target="_blank" rel="noreferrer">
                          <MessageCircle className="size-4" aria-hidden="true" />
                          {t('phase2:whatsapp.contact')}
                        </a>
                      ) : null
                    })()}
                    <Button size="sm" variant="secondary" disabled={updating || selected.status === 'Read'} onClick={() => void updateStatus('Read')} leadingIcon={<Eye className="size-4" />}>
                      {t('coach:inbox.markRead')}
                    </Button>
                    <Button size="sm" variant="secondary" disabled={updating || selected.status === 'Replied'} onClick={() => void updateStatus('Replied')} leadingIcon={<CheckCheck className="size-4" />}>
                      {t('coach:inbox.markReplied')}
                    </Button>
                    <Button size="sm" variant="ghost" disabled={updating || selected.status === 'Archived'} onClick={() => void updateStatus('Archived')} leadingIcon={<Archive className="size-4" />}>
                      {t('coach:inbox.archive')}
                    </Button>
                  </div>
                  <p className="text-caption text-brand-text-muted">{t('coach:inbox.createClientHint')}</p>
                </div>
                {updating && <p className="text-caption text-brand-text-muted">{t('coach:inbox.updating')}</p>}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
