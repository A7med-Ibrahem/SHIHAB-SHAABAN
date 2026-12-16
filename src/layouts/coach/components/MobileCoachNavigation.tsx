import { useTranslation } from 'react-i18next'
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher'
import { Dialog } from '@/components/ui'
import { CoachNavigation } from './CoachNavigation'

interface MobileCoachNavigationProps {
  readonly open: boolean
  readonly onClose: () => void
}

/** Dialog drawer reuses Task 05 focus, Escape, and scroll-lock behavior. */
export function MobileCoachNavigation({ open, onClose }: MobileCoachNavigationProps) {
  const { t } = useTranslation()

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('coach:navigationMenu')}
      description={t('coach:navigationMenuDescription')}
      size="sm"
    >
      <div id="coach-mobile-navigation" className="flex flex-col gap-5">
        <nav aria-label={t('coach:mainNavLabel')}>
          <CoachNavigation onNavigate={onClose} />
        </nav>
        <div className="border-t border-brand-border-subtle pt-4">
          <LanguageSwitcher />
        </div>
      </div>
    </Dialog>
  )
}
