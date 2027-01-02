# Operação Primeira Venda — KR Achadinhos PRO

Fila privada de revisão de ofertas de quatro canais: Shopee, Mercado Livre, TikTok Shop e Influenciador Magalu. Este utilitário não é um serviço novo: não acessa APIs, não usa tokens, não grava no Supabase, não abre links, não altera a programação do Worker e não publica anúncios.

## Executar localmente

```sh
node --test bot/first-sale-core.test.mjs
node bot/first-sale-core.mjs /caminho/privado/produtos.json /caminho/privado/verificacoes.json > /caminho/privado/plano.json
```

Não colocar dados reais nesses arquivos no GitHub, em logs ou em artefatos públicos de CI. `produtos.json` é uma lista de registros reais exportados pelo administrador, com `id`, `platform` (`shopee`, `mercado-livre`, `tiktok-shop`, `magalu`), `name`, `category`, `price_cents`, `affiliate_url`, `image_url`, `affiliate_link_expires_at` (obrigatório para TikTok Shop) e, se originado no radar, `checked_at` e `expires_at`. Adaptar registros do radar para a plataforma Shopee. A data de atualização do catálogo não comprova o preço atual.

`verificacoes.json` é um objeto indexado por `id`. Registrar somente verificações efetivamente realizadas no anúncio ou painel oficial: `verified_at`, `source` (ID da plataforma), `name`, `product_identity_confirmed`, `title_claims_confirmed`, `price_cents`, `variant_confirmed`, `price_unconditional`, `coupon_required`, `payment_condition_required`, `in_stock`, `purchase_enabled`, `affiliate_url`, `affiliate_confirmed`, `commission_rate` (fração de 0 a 1), `commission_confirmed`, `image_url`, `image_rights_confirmed`. A confirmação tem validade máxima de duas horas e não substitui a conferência imediatamente antes da postagem. Não abrir o link próprio apenas para testá-lo.

O resultado indica a prioridade de revisão por plataforma, os bloqueios e, apenas quando todos os requisitos são satisfeitos, um pacote de rascunhos para aprovação manual. Não é previsão de demanda, alcance, comissão ou venda. A primeira venda deve ser confirmada pelo painel oficial da plataforma.

## Influenciador Magalu — entrada manual, sem API

- A loja precisa estar aprovada e ativa. A URL geral da loja permite divulgação institucional, mas não comprova o link de um produto.
- Use o link de produto gerado pela própria conta. A lista inicial aceita apenas os domínios oficiais `magazinevoce.com.br` e `influenciadormagalu.com.br`; outros formatos de app/encurtadores permanecem pendentes até que sua origem seja verificada. Não fabricar links nem clicar neles para testá-los.
- Acrescente às verificações `magalu_account_active`, `magalu_link_generated_officially`, `magalu_link_kind` (valor `product`), `magalu_organic_only`, `magalu_no_spam`, `magalu_independent_disclosure`, `magalu_media_unmodified` e `magalu_brand_permission_confirmed`. Cada campo booleano deve ser confirmado; o último indica que a mídia e eventuais elementos de marca usados têm autorização aplicável ou não utilizam material de marca protegido. Nunca alterar peças oficiais ou usar a imagem da Lu sem autorização expressa.
- Manter divulgação orgânica nos próprios canais, sem anúncios pagos, mensagens em massa sem consentimento, falsificação de identidade ou representação da marca. Validar comissão vigente no painel, e contabilizar vendas conforme as regras do programa, não como simples cliques ou pedidos registrados.
- Referências oficiais (consultadas em 01/01/2027): [Regras de divulgação](https://www.magazinevoce.com.br/blog/artigo/regras-de-divulgacao) e [Contrato do Influenciador atualizado em 29/12/2026](https://www.magazinevoce.com.br/blog/artigo/contrato-do-influenciador).

Este fluxo não altera a vitrine, o catálogo em produção nem o esquema do Supabase. A entrada de novos registros segue revisão e autorização separadas.

## Crescimento orgânico

1. Testar um vídeo demonstrativo curto com mídia autorizada e CTA legítimo.
2. Testar um carrossel com comparações práticas e uma enquete de interesse.
3. Registrar métricas reais de alcance, salvamentos, compartilhamentos, cliques e vendas; comparar os formatos antes de repetir a estratégia. Sem dados, declarar desconhecido, não zero.

Publicação manual e somente após aprovação. Sem tráfego artificial, scraping ou serviços pagos.
