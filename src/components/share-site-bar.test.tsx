import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ShareSiteBar } from './share-site-bar'
import { SITE_URL } from '@/lib/share'

const writeText = vi.fn().mockResolvedValue(undefined)

// O userEvent.setup() instala o próprio stub de clipboard; o mock precisa
// ser aplicado depois dele.
function stubClipboard() {
  Object.defineProperty(window.navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
  })
}

describe('ShareSiteBar', () => {
  it('mostra o texto de chamada e os links de compartilhar das redes', () => {
    render(<ShareSiteBar />)

    expect(
      screen.getByText(/Compartilhe a KR Achadinhos PRO/),
    ).toBeInTheDocument()

    const whatsapp = screen.getByRole('link', {
      name: 'Compartilhar no WhatsApp',
    })
    expect(whatsapp.getAttribute('href')).toContain('https://wa.me/?text=')
    expect(decodeURIComponent(whatsapp.getAttribute('href')!)).toContain(
      SITE_URL,
    )

    const facebook = screen.getByRole('link', {
      name: 'Compartilhar no Facebook',
    })
    expect(facebook.getAttribute('href')).toContain(
      'https://www.facebook.com/sharer/sharer.php?u=',
    )
    expect(decodeURIComponent(facebook.getAttribute('href')!)).toContain(
      SITE_URL,
    )

    const x = screen.getByRole('link', { name: 'Compartilhar no X (Twitter)' })
    expect(x.getAttribute('href')).toContain('https://twitter.com/intent/tweet')
    expect(decodeURIComponent(x.getAttribute('href')!)).toContain(SITE_URL)

    const telegram = screen.getByRole('link', {
      name: 'Compartilhar no Telegram',
    })
    expect(telegram.getAttribute('href')).toContain('https://t.me/share/url')
    expect(decodeURIComponent(telegram.getAttribute('href')!)).toContain(
      SITE_URL,
    )

    for (const link of [whatsapp, facebook, x, telegram]) {
      expect(link).toHaveAttribute('target', '_blank')
      expect(link.getAttribute('rel')).toContain('noopener')
    }
  })

  it('Instagram não usa link inventado: o botão copia o link da loja', async () => {
    const user = userEvent.setup()
    stubClipboard()
    render(<ShareSiteBar />)

    const instagram = screen.getByRole('button', {
      name: /Instagram: copiar o link/,
    })
    await user.click(instagram)

    expect(writeText).toHaveBeenCalledWith(SITE_URL)
    expect(
      await screen.findByText(/Link copiado! Cole no seu Instagram/),
    ).toBeInTheDocument()
  })

  it('botão "Copiar link" copia a URL da loja e mostra a confirmação', async () => {
    const user = userEvent.setup()
    stubClipboard()
    render(<ShareSiteBar />)

    await user.click(
      screen.getByRole('button', { name: 'Copiar o link da loja' }),
    )

    expect(writeText).toHaveBeenCalledWith(SITE_URL)
    expect(
      await screen.findByText(/Link copiado! Agora é só colar/),
    ).toBeInTheDocument()
  })

  it('mostra o botão de baixar a arte pronta para o Instagram', () => {
    render(<ShareSiteBar />)
    expect(
      screen.getByRole('button', {
        name: 'Baixar arte pronta para postar no Instagram',
      }),
    ).toBeInTheDocument()
  })
})
