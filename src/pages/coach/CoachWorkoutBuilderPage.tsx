import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, ArrowLeft, RefreshCw } from 'lucide-react'
import { Button, EmptyState, Spinner, useToast } from '@/components/ui'
import { getClient } from '@/features/clients/api'
import {
  assignPlan, createTemplate, getPlan, getTemplate, updatePlan, updateTemplate,
} from '@/features/workouts/api'
import {
  builderToPlanPayload, builderToTemplatePayload, emptyBuilderForm,
  planToBuilderForm, templateToBuilderForm, templateToPlanForm, type BuilderForm,
} from '@/features/workouts/builderForm'
import type { ClientWorkoutPlan, WorkoutTemplate } from '@/features/workouts/types'
import { WorkoutBuilder } from '@/features/workouts/WorkoutBuilder'
import { routePaths, toCoachClientProfile } from '@/routes/routePaths'

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; form: BuilderForm; clientName?: string; clientId?: string }

export function CoachWorkoutBuilderPage() {
  const { t } = useTranslation(['phase3', 'common'])
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()

  const mode = params.get('mode') === 'plan' ? 'plan' : 'template'
  const templateId = params.get('templateId')
  const planId = params.get('planId')
  const clientId = params.get('clientId')

  const [state, setState] = useState<LoadState>({ status: 'loading' })

  const load = useCallback(async (signal?: AbortSignal) => {
    setState({ status: 'loading' })
    try {
      if (mode === 'template') {
        if (templateId) {
          const template: WorkoutTemplate = await getTemplate(templateId, signal)
          if (signal?.aborted) return
          setState({ status: 'ready', form: templateToBuilderForm(template) })
        } else {
          setState({ status: 'ready', form: emptyBuilderForm('template') })
        }
        return
      }

      if (planId) {
        const plan: ClientWorkoutPlan = await getPlan(planId, signal)
        if (signal?.aborted) return
        setState({
          status: 'ready',
          form: planToBuilderForm(plan),
          clientId: plan.clientUserId,
          clientName: plan.clientFullName,
        })
        return
      }

      if (templateId && clientId) {
        const [template, client] = await Promise.all([
          getTemplate(templateId, signal),
          getClient(clientId, signal),
        ])
        if (signal?.aborted) return
        setState({
          status: 'ready',
          form: templateToPlanForm(template, clientId),
          clientId,
          clientName: client.fullName,
        })
        return
      }

      if (!clientId) {
        setState({ status: 'error' })
        return
      }
      const client = await getClient(clientId, signal)
      if (signal?.aborted) return
      setState({
        status: 'ready',
        form: emptyBuilderForm('plan', clientId),
        clientId,
        clientName: client.fullName,
      })
    } catch {
      if (!signal?.aborted) setState({ status: 'error' })
    }
  }, [mode, templateId, planId, clientId])

  useEffect(() => {
    const controller = new AbortController()
    queueMicrotask(() => { void load(controller.signal) })
    return () => controller.abort()
  }, [load])

  function handleCancel() {
    if (mode === 'plan' && state.status === 'ready' && state.clientId) {
      navigate(toCoachClientProfile(state.clientId))
    } else {
      navigate(routePaths.coach.workouts)
    }
  }

  async function handleSubmit(form: BuilderForm) {
    if (mode === 'template') {
      const payload = builderToTemplatePayload(form)
      if (form.id) await updateTemplate(form.id, payload)
      else await createTemplate(payload)
      toast.notify({ variant: 'success', message: t('phase3:builder.saveSuccess') })
      navigate(routePaths.coach.workouts)
      return
    }

    const targetClientId = form.clientId ?? (state.status === 'ready' ? state.clientId : undefined)
    if (!targetClientId) throw new Error('Missing client')
    if (form.id) {
      await updatePlan(form.id, builderToPlanPayload(form))
    } else {
      await assignPlan(targetClientId, {
        ...builderToPlanPayload(form),
        status: form.status,
      })
    }
    toast.notify({ variant: 'success', message: t('phase3:builder.saveSuccess') })
    navigate(toCoachClientProfile(targetClientId))
  }

  if (state.status === 'loading') {
    return (
      <div className="flex items-center gap-2 py-10 text-brand-text-secondary">
        <Spinner size="sm" />
        <span>{t('common:loading')}</span>
      </div>
    )
  }

  if (state.status === 'error') {
    return (
      <EmptyState
        icon={<AlertTriangle />}
        title={t('phase3:builder.loadError')}
        action={<Button variant="outline" onClick={() => void load()} leadingIcon={<RefreshCw className="size-4" />}>{t('common:retry')}</Button>}
      />
    )
  }

  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" onClick={handleCancel} leadingIcon={<ArrowLeft className="size-4" />}>
        {t('common:back')}
      </Button>
      <WorkoutBuilder
        key={`${mode}:${templateId ?? ''}:${planId ?? ''}:${clientId ?? ''}`}
        initialForm={state.form}
        clientName={state.clientName}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />
    </div>
  )
}
