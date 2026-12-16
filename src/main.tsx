import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { brand } from './config/brand'
import { initialLocale } from './i18n'
import { applyDocumentLanguage } from './i18n/documentLanguage'
import { applyBrandToDocument } from './utils/applyBrand'
import './styles/index.css'

applyBrandToDocument(brand)
applyDocumentLanguage(initialLocale)

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Root element #root was not found')
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
