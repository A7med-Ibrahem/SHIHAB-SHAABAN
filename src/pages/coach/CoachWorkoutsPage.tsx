import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BookOpen } from 'lucide-react'
import { Tabs } from '@/components/ui'
import { ExerciseLibrarySection } from '@/features/workouts/ExerciseLibrarySection'
import { StarterLibraryDialog } from '@/features/workouts/StarterLibraryDialog'
import { WorkoutTemplatesSection } from '@/features/workouts/WorkoutTemplatesSection'

export function CoachWorkoutsPage() {
  const { t } = useTranslation(['phase3', 'common'])
  const [tab, setTab] = useState('templates')
  const [starterOpen, setStarterOpen] = useState(false)

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-overline uppercase tracking-[0.14em] text-brand-primary">
            {t('phase3:nav.trainingProgramsLabel')}
          </p>
          <h1 className="text-h2 text-brand-text">{t('phase3:nav.workoutsTitle')}</h1>
          <p className="mt-2 max-w-2xl text-body-small text-brand-text-secondary">
            {t('phase3:templates.subtitle')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setStarterOpen(true)}
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-button border border-brand-border bg-brand-surface-elevated px-4 text-body-small font-medium text-brand-text transition-colors duration-150 hover:bg-brand-surface focus-visible:shadow-focus focus-visible:outline-none"
        >
          <BookOpen className="size-4" aria-hidden="true" />
          {t('phase3:starter.action')}
        </button>
      </div>
      <Tabs
        label={t('phase3:nav.workoutsTitle')}
        value={tab}
        onValueChange={setTab}
        items={[
          {
            value: 'templates',
            label: t('phase3:common.templates'),
            content: <WorkoutTemplatesSection />,
          },
          {
            value: 'library',
            label: t('phase3:common.exercises'),
            content: <ExerciseLibrarySection />,
          },
        ]}
      />
      <StarterLibraryDialog open={starterOpen} onClose={() => setStarterOpen(false)} />
    </div>
  )
}
