import type { PropsWithChildren } from 'react'
import { I18nextProvider } from 'react-i18next'
import { BrowserRouter } from 'react-router-dom'
import { ToastProvider } from '@/components/ui/toast/ToastProvider'
import { useDocumentLanguage } from '@/hooks/useDocumentLanguage'
import { i18n } from '@/i18n'
import { AuthProvider } from '@/features/auth/AuthProvider'
import { BrandProvider } from './BrandProvider'

function DocumentLanguageSync() {
  useDocumentLanguage()
  return null
}

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <I18nextProvider i18n={i18n}>
      <BrandProvider>
        <DocumentLanguageSync />
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>{children}</ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      </BrandProvider>
    </I18nextProvider>
  )
}
