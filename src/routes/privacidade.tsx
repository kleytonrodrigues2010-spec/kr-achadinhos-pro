import { createFileRoute, Link } from '@tanstack/react-router'
import { LegalPage } from '@/components/legal-page'
import { pageHead } from '@/lib/seo'

export const Route = createFileRoute('/privacidade')({
  head: () =>
    pageHead({
      title: 'Política de privacidade',
      description: 'Como o KR Achadinhos PRO trata dados pessoais, em conformidade com a LGPD.',
      path: '/privacidade',
    }),
  component: Privacidade,
})

function Privacidade() {
  return (
    <LegalPage title="Política de privacidade" updated="4 de dezembro de 2026">
      <p>
        Esta política explica como o <strong>KR Achadinhos PRO</strong> trata
        informações de visitantes, em conformidade com a Lei Geral de Proteção de
        Dados Pessoais (Lei nº 13.709/2018 — LGPD).
      </p>

      <h2>1. Dados que coletamos</h2>
      <ul>
        <li>
          <strong>Favoritos e tema:</strong> sua lista de favoritos e a
          preferência de tema claro/escuro ficam salvas somente no armazenamento
          local do seu navegador. Elas não são enviadas aos nossos servidores.
        </li>
        <li>
          <strong>Cliques em produtos:</strong> quando o controle de cliques
          estiver ativo, contaremos de forma agregada quantas vezes cada link de
          produto é acessado, para saber quais achados interessam mais. Essa
          contagem não identifica você.
        </li>
        <li>
          <strong>Registros técnicos:</strong> nossa hospedagem (GitHub Pages) e o Supabase podem
          manter registros técnicos de acesso, como endereço IP e navegador, por
          motivos de segurança e funcionamento.
        </li>
        <li>
          <strong>Área administrativa:</strong> somente a equipe do site faz
          login (Supabase Auth). Para ela, é usada uma sessão salva no navegador
          necessário ao acesso. Visitantes não precisam de cadastro.
        </li>
      </ul>

      <h2>2. Lojas parceiras</h2>
      <p>
        Ao clicar em um link de afiliado, você é direcionado à Shopee, ao
        Mercado Livre ou ao TikTok Shop. A partir daí, a coleta de dados, os cookies de rastreamento
        de afiliado e a compra seguem as políticas de privacidade dessas lojas.
      </p>

      <h2>3. Compartilhamento</h2>
      <p>
        Não vendemos nem compartilhamos dados pessoais com terceiros para fins de
        marketing. O compartilhamento pelo WhatsApp é iniciado por você e envia
        apenas o texto e o link do produto.
      </p>

      <h2>4. Seus direitos</h2>
      <p>
        Você pode apagar seus favoritos a qualquer momento pela página{' '}
        <Link to="/favoritos" className="text-highlight underline underline-offset-4">Favoritos</Link>{' '}
        ou limpando os dados do site no seu navegador. Para dúvidas sobre esta
        política ou sobre os direitos previstos na LGPD, entre em contato pelos
        canais oficiais do KR Achadinhos PRO.
      </p>

      <h2>5. Alterações</h2>
      <p>
        Esta política pode ser atualizada. A data da última atualização aparece
        no topo da página.
      </p>
    </LegalPage>
  )
}
