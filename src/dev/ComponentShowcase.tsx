import { useState, type ReactNode } from 'react'
import {
  Bell,
  Inbox,
  Mail,
  MoreHorizontal,
  Pencil,
  Plus,
  Save,
  Settings,
  Trash2,
  UserPlus,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher'
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  Checkbox,
  Dialog,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownSeparator,
  DropdownTrigger,
  EmptyState,
  Input,
  Select,
  Skeleton,
  Spinner,
  Switch,
  Tabs,
  Textarea,
  Tooltip,
  useToast,
} from '@/components/ui'

// Neutral generated graphic only — not a coach/client photo or business data.
const demoAvatarSrc = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="white"/><circle cx="32" cy="24" r="11" fill="black"/><path d="M12 60c2-12 10-18 20-18s18 6 20 18z" fill="black"/></svg>',
)}`

function Section({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <section className="rounded-card border border-brand-border bg-brand-surface p-5 shadow-card sm:p-6">
      <h2 className="mb-6 text-h4 text-brand-text">{title}</h2>
      <div className="space-y-7">{children}</div>
    </section>
  )
}

function Row({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <div>
      <p className="mb-3 text-overline font-bold uppercase tracking-[0.14em] text-brand-text-muted">
        {label}
      </p>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  )
}

/** Development-only visual and interaction QA surface. Never imported in production. */
export default function ComponentShowcase() {
  const { t } = useTranslation()
  const { notify } = useToast()
  const [dialogOpen, setDialogOpen] = useState(false)

  const planOptions = [
    { value: 'basic', label: t('ui:options.basic') },
    { value: 'pro', label: t('ui:options.pro') },
    { value: 'elite', label: t('ui:options.elite') },
  ]

  return (
    <main className="min-h-screen bg-brand-background text-brand-text">
      <div className="fixed top-4 end-4 z-10">
        <LanguageSwitcher />
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <header className="mb-10 border-b border-brand-border pb-8 text-start">
          <p className="text-overline font-bold uppercase tracking-[0.18em] text-brand-primary">
            {t('brand:name')}
          </p>
          <h1 className="mt-3 text-h2 text-brand-text">{t('ui:showcase.title')}</h1>
          <p className="mt-3 max-w-2xl text-body-small text-brand-text-secondary">
            {t('ui:showcase.subtitle')}
          </p>
        </header>

        <div className="grid gap-6">
          <Section title={t('ui:showcase.buttons')}>
            <Row label={t('ui:showcase.variants')}>
              <Button variant="primary">{t('common:save')}</Button>
              <Button variant="secondary">{t('common:cancel')}</Button>
              <Button variant="outline">{t('common:confirm')}</Button>
              <Button variant="ghost">{t('common:edit')}</Button>
              <Button variant="danger">{t('common:delete')}</Button>
            </Row>
            <Row label={t('ui:showcase.sizes')}>
              <Button size="sm">{t('common:save')}</Button>
              <Button size="md">{t('common:save')}</Button>
              <Button size="lg">{t('common:save')}</Button>
            </Row>
            <Row label={t('ui:showcase.states')}>
              <Button loading>{t('ui:showcase.loading')}</Button>
              <Button disabled>{t('ui:showcase.disabled')}</Button>
              <Button leadingIcon={<Plus />}>{t('ui:showcase.iconUsage')}</Button>
              <Button leadingIcon={<Bell />} variant="outline">
                {t('ui:showcase.iconUsage')}
              </Button>
            </Row>
            <Row label={t('ui:showcase.fullWidth')}>
              <Button fullWidth leadingIcon={<Save />}>
                {t('common:save')}
              </Button>
            </Row>
          </Section>

          <Section title={t('ui:showcase.formControls')}>
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-6">
                <Input
                  label={t('ui:fields.fullName')}
                  placeholder={t('ui:fields.fullNamePlaceholder')}
                  helperText={t('ui:fields.helper')}
                  leadingAccessory={<Mail className="size-4" />}
                />
                <Input
                  label={t('ui:fields.fullName')}
                  placeholder={t('ui:fields.fullNamePlaceholder')}
                  error={t('ui:fields.error')}
                />
                <Input label={t('ui:fields.disabledLabel')} disabled />
              </div>
              <div className="space-y-6">
                <Textarea
                  label={t('ui:fields.notes')}
                  placeholder={t('ui:fields.notesPlaceholder')}
                  helperText={t('ui:fields.helper')}
                />
                <Select
                  label={t('ui:fields.plan')}
                  options={planOptions}
                  helperText={t('ui:fields.helper')}
                />
                <Select label={t('ui:fields.plan')} options={planOptions} error={t('ui:fields.error')} />
              </div>
            </div>
            <div className="grid gap-5 border-t border-brand-border-subtle pt-6 sm:grid-cols-2">
              <Checkbox
                label={t('ui:fields.remember')}
                description={t('ui:fields.helper')}
                defaultChecked
              />
              <Checkbox label={t('ui:fields.remember')} indeterminate />
              <Checkbox label={t('ui:fields.disabledLabel')} disabled />
              <Switch
                label={t('ui:fields.notifications')}
                description={t('ui:fields.helper')}
                defaultChecked
              />
              <Switch label={t('ui:fields.notifications')} disabled />
            </div>
          </Section>

          <Section title={t('ui:showcase.display')}>
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <div>
                    <h3 className="text-h4 text-brand-text">{t('ui:card.title')}</h3>
                    <p className="mt-1 text-caption text-brand-text-secondary">
                      {t('ui:card.description')}
                    </p>
                  </div>
                  <Badge variant="success">{t('ui:badges.success')}</Badge>
                </CardHeader>
                <CardContent>
                  <p className="text-body-small text-brand-text-secondary">{t('ui:card.content')}</p>
                </CardContent>
                <CardFooter>
                  <Button size="sm" variant="outline">
                    {t('common:edit')}
                  </Button>
                </CardFooter>
              </Card>

              <div className="space-y-6">
                <Row label={t('ui:showcase.variants')}>
                  <Badge variant="neutral">{t('ui:badges.neutral')}</Badge>
                  <Badge variant="success">{t('ui:badges.success')}</Badge>
                  <Badge variant="warning">{t('ui:badges.warning')}</Badge>
                  <Badge variant="error">{t('ui:badges.error')}</Badge>
                  <Badge variant="info">{t('ui:badges.info')}</Badge>
                  <Badge variant="brand">{t('ui:badges.brand')}</Badge>
                </Row>
                <Row label={t('ui:showcase.display')}>
                  <div className="flex items-center gap-3">
                    <Avatar src={demoAvatarSrc} alt={t('ui:avatar.imageAlt')} size="lg" />
                    <span className="text-body-small text-brand-text-secondary">
                      {t('ui:avatar.withImage')}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Avatar name={t('ui:avatar.name')} alt={t('ui:avatar.name')} size="lg" />
                    <span className="text-body-small text-brand-text-secondary">
                      {t('ui:avatar.fallback')}
                    </span>
                  </div>
                </Row>
              </div>
            </div>

            <Tabs
              label={t('ui:tabs.label')}
              items={[
                { value: 'overview', label: t('ui:tabs.overview'), content: t('ui:tabs.overviewPanel') },
                { value: 'details', label: t('ui:tabs.details'), content: t('ui:tabs.detailsPanel') },
                { value: 'settings', label: t('ui:tabs.settings'), content: t('ui:tabs.settingsPanel') },
              ]}
            />
          </Section>

          <Section title={t('ui:showcase.interactions')}>
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="flex flex-col items-start gap-3">
                <Button onClick={() => setDialogOpen(true)} leadingIcon={<Settings />}>
                  {t('ui:dialog.open')}
                </Button>
                <Dropdown>
                  <DropdownTrigger variant="outline" leadingIcon={<MoreHorizontal />}>
                    {t('ui:dropdown.trigger')}
                  </DropdownTrigger>
                  <DropdownMenu>
                    <DropdownItem icon={<Pencil />}>{t('ui:dropdown.edit')}</DropdownItem>
                    <DropdownItem icon={<UserPlus />}>{t('ui:dropdown.duplicate')}</DropdownItem>
                    <DropdownSeparator />
                    <DropdownItem icon={<Trash2 />}>{t('ui:dropdown.archive')}</DropdownItem>
                    <DropdownItem disabled>{t('ui:dropdown.unavailable')}</DropdownItem>
                  </DropdownMenu>
                </Dropdown>
                <Tooltip content={t('ui:tooltip.content')}>
                  <Button variant="ghost">{t('ui:tooltip.trigger')}</Button>
                </Tooltip>
              </div>
              <div className="lg:col-span-2">
                <p className="text-body-small text-brand-text-secondary">
                  {t('ui:dialog.description')}
                </p>
              </div>
            </div>
          </Section>

          <Section title={t('ui:showcase.feedback')}>
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-6">
                <Row label={t('ui:showcase.states')}>
                  <Button
                    onClick={() =>
                      notify({
                        variant: 'success',
                        title: t('ui:toast.successTitle'),
                        message: t('ui:toast.successMessage'),
                      })
                    }
                  >
                    {t('ui:toast.trigger')}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() =>
                      notify({
                        variant: 'error',
                        title: t('ui:toast.errorTitle'),
                        message: t('ui:toast.errorMessage'),
                      })
                    }
                  >
                    {t('ui:toast.errorTitle')}
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      notify({
                        variant: 'warning',
                        title: t('ui:toast.warningTitle'),
                        message: t('ui:toast.warningMessage'),
                      })
                    }
                  >
                    {t('ui:toast.warningTitle')}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() =>
                      notify({
                        variant: 'info',
                        title: t('ui:toast.infoTitle'),
                        message: t('ui:toast.infoMessage'),
                      })
                    }
                  >
                    {t('ui:toast.infoTitle')}
                  </Button>
                </Row>
                <Row label={t('ui:spinner.label')}>
                  <Spinner label={t('ui:spinner.label')} />
                </Row>
                <div>
                  <p className="mb-3 text-overline font-bold uppercase tracking-[0.14em] text-brand-text-muted">
                    {t('ui:skeleton.label')}
                  </p>
                  <div className="space-y-3 rounded-md border border-brand-border bg-brand-background-elevated p-4">
                    <Skeleton className="w-2/3" />
                    <Skeleton />
                    <Skeleton shape="circle" />
                    <Skeleton shape="rectangle" />
                  </div>
                </div>
              </div>

              <EmptyState
                icon={<Inbox />}
                title={t('ui:empty.title')}
                description={t('ui:empty.description')}
                action={
                  <Button size="sm" leadingIcon={<Plus />}>
                    {t('ui:empty.action')}
                  </Button>
                }
              />
            </div>
          </Section>
        </div>
      </div>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={t('ui:dialog.title')}
        description={t('ui:dialog.description')}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>
              {t('common:cancel')}
            </Button>
            <Button onClick={() => setDialogOpen(false)}>{t('common:confirm')}</Button>
          </>
        }
      >
        {t('ui:dialog.content')}
      </Dialog>
    </main>
  )
}
