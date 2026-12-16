import { useCallback, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react'
import { ToastContext } from './ToastContext'
import { ToastViewport } from './ToastViewport'
import type { ToastContextValue, ToastOptions, ToastRecord } from './types'

const DEFAULT_DURATION = 5000

/** Lightweight UI notification host. This is not a backend notification system. */
export function ToastProvider({ children }: PropsWithChildren) {
  const [toasts, setToasts] = useState<ToastRecord[]>([])
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())
  const nextIdRef = useRef(0)

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))

    const timer = timersRef.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timersRef.current.delete(id)
    }
  }, [])

  const notify = useCallback(
    (options: ToastOptions): string => {
      const id = `toast-${nextIdRef.current}`
      nextIdRef.current += 1

      const toast: ToastRecord = {
        id,
        message: options.message,
        title: options.title,
        variant: options.variant ?? 'info',
        duration: options.duration ?? DEFAULT_DURATION,
      }

      setToasts((current) => [...current, toast])

      if (toast.duration > 0) {
        timersRef.current.set(
          id,
          setTimeout(() => dismiss(id), toast.duration),
        )
      }

      return id
    },
    [dismiss],
  )

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      for (const timer of timers.values()) {
        clearTimeout(timer)
      }
      timers.clear()
    }
  }, [])

  const value = useMemo<ToastContextValue>(() => ({ notify, dismiss }), [notify, dismiss])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  )
}
