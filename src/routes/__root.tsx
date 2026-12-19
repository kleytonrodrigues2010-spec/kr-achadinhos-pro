import { HeadContent, Outlet, createRootRoute } from '@tanstack/react-router'

import { AuthCallback } from '@/components/auth-callback'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { NotFoundPage } from '@/components/error-pages'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { themeInitScript } from '@/hooks/use-theme'
import { SITE_URL } from '@/lib/share'
import { SITE_NAME, SITE_SLOGAN } from '@/lib/seo'

import '../styles.css'

const siteDescription =
  'Catálogo de achadinhos da Shopee, do Mercado Livre e do TikTok Shop com busca inteligente, filtros por categoria e preço, comparador de preços, promoções do dia e favoritos. Achados inteligentes, economia de verdade.'

const jsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  description: SITE_SLOGAN,
  url: SITE_URL,
  inLanguage: 'pt-BR',
  potentialAction: {
    '@type': 'SearchAction',
    target: `${SITE_URL}/catalogo?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
})

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: `${SITE_NAME} — ${SITE_SLOGAN}` },
      { name: 'description', content: siteDescription },
      { name: 'theme-color', content: '#101827' },
      { property: 'og:site_name', content: SITE_NAME },
      { property: 'og:title', content: SITE_NAME },
      { property: 'og:description', content: siteDescription },
      { property: 'og:type', content: 'website' },
      { property: 'og:locale', content: 'pt_BR' },
      { name: 'twitter:card', content: 'summary' },
    ],
    links: [
      { rel: 'icon', href: `${import.meta.env.BASE_URL}favicon.svg`, type: 'image/svg+xml' },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700;800&display=swap',
      },
    ],
    scripts: [
      { children: themeInitScript },
      { type: 'application/ld+json', children: jsonLd },
    ],
  }),
  component: RootLayout,
  notFoundComponent: NotFoundPage,
})

function RootLayout() {
  return (
    <>
      <HeadContent />
      <div className="flex min-h-svh flex-col">
        <TooltipProvider>
          <a
            href="#conteudo"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
          >
            Pular para o conteúdo
          </a>
          <SiteHeader />
          <div id="conteudo" className="flex-1">
            <Outlet />
          </div>
          <SiteFooter />
        </TooltipProvider>
        <AuthCallback />
        <Toaster />
      </div>
    </>
  )
}
