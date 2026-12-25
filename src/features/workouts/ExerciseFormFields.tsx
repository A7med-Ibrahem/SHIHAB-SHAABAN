import { useTranslation } from 'react-i18next'
import { Input, Select, Textarea } from '@/components/ui'
import { type ExerciseFormErrors, type ExerciseFormState } from './exerciseForm'
import { muscleGroups, type MuscleGroup } from './types'

type ExerciseFormFieldsProps = {
  readonly form: ExerciseFormState
  readonly errors: ExerciseFormErrors
  readonly disabled: boolean
  readonly onChange: <K extends keyof ExerciseFormState>(key: K, value: ExerciseFormState[K]) => void
}

/** Shared fields for creating/editing a library exercise (library screen + builder inline dialog). */
export function ExerciseFormFields({ form, errors, disabled, onChange }: ExerciseFormFieldsProps) {
  const { t } = useTranslation(['phase3', 'common'])

  return (
    <div className="space-y-4">
      {errors.form && <p className="text-body-small text-error-text" role="alert">{errors.form}</p>}
      <Input
        label={t('phase3:library.form.name')}
        value={form.name}
        onChange={(e) => onChange('name', e.target.value)}
        placeholder={t('phase3:library.form.namePlaceholder')}
        error={errors.name}
        maxLength={200}
        required
        disabled={disabled}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label={t('phase3:library.form.muscleGroup')}
          value={form.muscleGroup}
          onChange={(e) => onChange('muscleGroup', e.target.value as MuscleGroup)}
          options={muscleGroups.map((value) => ({ value, label: t(`phase3:muscleGroups.${value}`) }))}
          disabled={disabled}
        />
        <Input
          label={t('phase3:library.form.equipment')}
          value={form.equipment}
          onChange={(e) => onChange('equipment', e.target.value)}
          placeholder={t('phase3:library.form.equipmentPlaceholder')}
          maxLength={100}
          disabled={disabled}
        />
      </div>
      <Input
        label={t('phase3:library.form.videoUrl')}
        type="url"
        value={form.videoUrl}
        onChange={(e) => onChange('videoUrl', e.target.value)}
        placeholder={t('phase3:library.form.videoUrlPlaceholder')}
        helperText={t('phase3:library.form.videoUrlHelp')}
        error={errors.videoUrl}
        maxLength={500}
        disabled={disabled}
      />
      <Textarea
        label={t('phase3:library.form.instructions')}
        value={form.instructions}
        onChange={(e) => onChange('instructions', e.target.value)}
        placeholder={t('phase3:library.form.instructionsPlaceholder')}
        maxLength={4000}
        rows={4}
        disabled={disabled}
      />
    </div>
  )
}
