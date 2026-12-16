import { useTranslation } from 'react-i18next'
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher'
import { Dialog } from '@/components/ui'
import { ClientNavigation } from './ClientNavigation'

interface MobileClientNavigationProps {
  readonly open: boolean
  readonly onClose: () => void
}

/** Dialog-based More menu reusing Task 05 focus, Escape, and scroll-lock behavior. */
export function MobileClientNavigation({ open, onClose }: MobileClientNavigationProps) {
  const { t } = useTranslation()

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('client:moreMenu')}
      description={t('client:moreMenuDescription')}
      size="sm"
    >
      <div id="client-more-navigation" className="flex flex-col gap-5">
        <ClientNavigation variant="dialog" onNavigate={onClose} />
        <div className="border-t border-brand-border-subtle pt-4">
          <LanguageSwitcher />
        </div>
      </div>
    </Dialog>
  )
}
