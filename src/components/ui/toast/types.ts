export type ToastVariant = 'success' | 'error' | 'warning' | 'info'

export interface ToastOptions {
  readonly message: string
  readonly title?: string
  readonly variant?: ToastVariant
  /** Milliseconds before auto-dismiss. Use 0 to keep the toast until dismissed. */
  readonly duration?: number
}

export interface ToastRecord {
  readonly id: string
  readonly message: string
  readonly title?: string
  readonly variant: ToastVariant
  readonly duration: number
}

export interface ToastContextValue {
  readonly notify: (options: ToastOptions) => string
  readonly dismiss: (id: string) => void
}
