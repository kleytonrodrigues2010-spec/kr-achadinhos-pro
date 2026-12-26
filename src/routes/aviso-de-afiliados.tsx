import { createFileRoute } from '@tanstack/react-router'
import { LegalPage } from '@/components/legal-page'
import { pageHead } from '@/lib/seo'

export const Route = createFileRoute('/aviso-de-afiliados')({
  head: () =>
    pageHead({
      title: 'Aviso sobre links de afiliados',
      description:
        'Entenda como funcionam os links de afiliados do KR Achadinhos PRO e por que preços podem mudar.',
      path: '/aviso-de-afiliados',
    }),
  component: Aviso,
})

function Aviso() {
  return (
    <LegalPage title="Aviso sobre links de afiliados" updated="4 de dezembro de 2026">
      <p>
        O <strong>KR Achadinhos PRO</strong> é um site de curadoria de produtos
        que participa dos programas de afiliados da <strong>Shopee</strong>, do{' '}
        <strong>Mercado Livre</strong> e do <strong>TikTok Shop</strong>. O catálogo também pode incluir links da Amazon, sujeitos às regras do programa aplicável.
      </p>

      <h2>Como funciona</h2>
      <ul>
        <li>Alguns botões e links do site são links de afiliado.</li>
        <li>
          Se você comprar por esses links, podemos receber uma comissão da loja.
        </li>
        <li>
          <strong>Você não paga nada a mais</strong> por isso: o preço é o mesmo
          que você encontraria acessando a loja diretamente.
        </li>
      </ul>

      <h2>Recebimento de comissões</h2>
      <p>
        <strong>Podemos receber comissões.</strong> Quando uma compra é concluída
        por um link de afiliado do site, a plataforma (Shopee, Mercado Livre ou
        TikTok Shop ou Amazon) pode pagar ao KR Achadinhos PRO uma porcentagem do valor,
        conforme as regras do programa de afiliados de cada uma. As taxas variam
        por plataforma, categoria e campanha, e são definidas exclusivamente
        pelas lojas. O recebimento de comissão não altera o preço que você paga.
      </p>
      <p>
        Os textos e roteiros de divulgação gerados pelo site sempre identificam o
        conteúdo como publicidade (#publi) e informam que se trata de link de
        afiliado.
      </p>

      <h2>Compra e pagamento nas plataformas oficiais</h2>
      <p>
        O KR Achadinhos PRO não vende produtos, não recebe pagamentos e não
        armazena dados de cartão. Ao clicar em “Comprar na Shopee”, “Comprar no
        Mercado Livre” “Comprar no TikTok Shop” ou “Comprar na Amazon”, você é levado ao site ou
        aplicativo oficial da loja, onde acontecem a compra, o pagamento, a
        entrega, as trocas e o atendimento.
      </p>

      <h2>Validade dos links</h2>
      <p>
        Alguns links de afiliado têm prazo de validade — os links do TikTok Shop,
        por exemplo, valem por 100 dias. Acompanhamos esses prazos e, quando um
        link vence, o botão fica indisponível até ser renovado.
      </p>

      <h2>Preços e disponibilidade</h2>
      <p>
        Os preços exibidos são informados manualmente no momento do cadastro e
        podem mudar a qualquer momento na loja. O comparador de preços usa apenas
        esses valores informados manualmente — não fazemos coleta automática de
        dados das plataformas. O valor final, o frete, o estoque
        e as condições de pagamento são sempre os da página da loja. Não
        publicamos descontos, avaliações ou condições que não possamos confirmar.
      </p>

      <h2>Produtos demonstrativos</h2>
      <p>
        Itens marcados como <strong>“Demonstrativo”</strong> são exemplos usados
        para apresentar o site. Eles têm valores apenas ilustrativos e não
        possuem link de afiliado.
      </p>

      <h2>Independência</h2>
      <p>
        A seleção dos produtos é feita pela curadoria do KR Achadinhos PRO. O
        site não é um canal oficial da Shopee, do Mercado Livre, do TikTok
        Shop ou da Amazon, e as marcas
        citadas pertencem aos seus respectivos proprietários.
      </p>
    </LegalPage>
  )
}
