import { SITE_URL } from '@/lib/share'

export const SITE_NAME = 'KR Achadinhos PRO'
export const SITE_SLOGAN = 'Achados inteligentes, economia de verdade.'

/** Metadados padrão de uma página (title, description, Open Graph e canonical). */
export function pageHead(opts: { title: string; description: string; path: string; noindex?: boolean }) {
  const fullTitle = opts.title === SITE_NAME ? `${SITE_NAME} — ${SITE_SLOGAN}` : `${opts.title} | ${SITE_NAME}`
  const url = `${SITE_URL}${opts.path}`
  return {
    meta: [
      { title: fullTitle },
      { name: 'description', content: opts.description },
      { property: 'og:title', content: fullTitle },
      { property: 'og:description', content: opts.description },
      { property: 'og:url', content: url },
      { name: 'twitter:title', content: fullTitle },
      { name: 'twitter:description', content: opts.description },
      ...(opts.noindex ? [{ name: 'robots', content: 'noindex, follow' }] : []),
    ],
    links: [{ rel: 'canonical', href: url }],
  }
}
