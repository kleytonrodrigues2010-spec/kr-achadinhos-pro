import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { WhatsAppCommunityCard } from './whatsapp-community'
import { WHATSAPP_COMMUNITY_URL } from '@/lib/share'

describe('WhatsAppCommunityCard', () => {
  it('mostra a chamada da comunidade e o botão com o link de convite', () => {
    render(<WhatsAppCommunityCard />)

    expect(
      screen.getByText(/Comunidade KR no WhatsApp — Ofertas todo dia/),
    ).toBeInTheDocument()

    const cta = screen.getByRole('link', {
      name: 'Entrar na Comunidade KR no WhatsApp',
    })
    expect(cta.getAttribute('href')).toBe(WHATSAPP_COMMUNITY_URL)
    expect(cta.getAttribute('href')).toBe(
      'https://chat.whatsapp.com/HSI7xwgZX1kLdDge2F8KtS',
    )
    expect(cta).toHaveAttribute('target', '_blank')
    expect(cta.getAttribute('rel')).toContain('noopener')
  })
})
