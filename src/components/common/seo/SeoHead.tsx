import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { getSiteUrl } from '@/config/env'

type SeoHeadProps = {
  title: string
  description: string
  noIndex?: boolean
  image?: string
  type?: 'website' | 'article'
}

function upsertMeta(selector: string, attributes: Record<string, string>) {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    document.head.appendChild(el)
  }
  for (const [k, v] of Object.entries(attributes)) el.setAttribute(k, v)
}

function upsertLink(selector: string, attributes: Record<string, string>) {
  let el = document.head.querySelector<HTMLLinkElement>(selector)
  if (!el) {
    el = document.createElement('link')
    document.head.appendChild(el)
  }
  for (const [k, v] of Object.entries(attributes)) el.setAttribute(k, v)
}

function normalizeUrl(base: string, path: string): string {
  const cleanBase = base.replace(/\/+$/, '')
  const cleanPath = path === '/' ? '/' : `/${path.replace(/^\/+|\/+$/g, '')}`
  return `${cleanBase}${cleanPath}`
}

export function SeoHead({ title, description, noIndex = false, image, type = 'website' }: SeoHeadProps) {
  const location = useLocation()

  useEffect(() => {
    const siteUrl = getSiteUrl()
    const canonical = siteUrl ? normalizeUrl(siteUrl, location.pathname) : undefined
    const lang = document.documentElement.lang === 'ar' ? 'ar' : 'en'
    const locale = lang === 'ar' ? 'ar_EG' : 'en_US'

    document.title = title

    upsertMeta('meta[name="description"]', { name: 'description', content: description })
    upsertMeta('meta[name="robots"]', { name: 'robots', content: noIndex ? 'noindex, nofollow' : 'index, follow' })

    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: title })
    upsertMeta('meta[property="og:description"]', { property: 'og:description', content: description })
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: type })
    upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: 'SHIHAB SHAABAN' })
    upsertMeta('meta[property="og:locale"]', { property: 'og:locale', content: locale })
    if (canonical) upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonical })

    upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: image ? 'summary_large_image' : 'summary' })
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: title })
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: description })

    if (image) {
      upsertMeta('meta[property="og:image"]', { property: 'og:image', content: image })
      upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: image })
    }

    if (canonical) {
      upsertLink('link[rel="canonical"]', { rel: 'canonical', href: canonical })
    }
  }, [title, description, noIndex, image, type, location.pathname])

  return null
}
