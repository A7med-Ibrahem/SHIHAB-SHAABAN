import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { applyDocumentLanguage } from '@/i18n/documentLanguage'

/** Keeps <html lang/dir> and the active font stack in sync with i18next. */
export function useDocumentLanguage(): void {
  const { i18n } = useTranslation()
  const language = i18n.resolvedLanguage ?? i18n.language

  useEffect(() => {
    applyDocumentLanguage(language)
  }, [language])
}
