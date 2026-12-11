# KR Achadinhos PRO — Roteiro

Plataforma de marketing de afiliados (Shopee, Mercado Livre e TikTok Shop) em português, valores em reais, hospedada no Netlify usando apenas recursos gratuitos.

## Marco 1 — Vitrine pública ✅ (concluído)

- Identidade visual (azul escuro #101827, azul neon #22D3EE, amarelo #FACC15, branco), logotipo KR com sacola e raio, temas claro/escuro.
- Página inicial (dashboard) com ofertas em destaque, ofertas do dia e categorias.
- Catálogo com busca inteligente (sem acentos, sinônimos, prefixos) e filtros por plataforma, categoria, preço e ordenação, sincronizados com a URL.
- Página de produto com botão de afiliado, favoritos, compartilhamento no WhatsApp e copiar link.
- Ofertas do dia, Favoritos (salvos no navegador), Gerador de textos para redes sociais.
- Política de privacidade (LGPD) e aviso sobre links de afiliados.
- SEO: títulos/descrições por página, canonical, Open Graph, JSON-LD, robots.txt e sitemap.xml; produtos demonstrativos com `noindex`.
- Dados demonstrativos isolados em `src/data/fixtures.ts`.

## TikTok Shop + área administrativa ✅ (concluído em 4/12/2026)

- TikTok Shop como terceira plataforma (`tiktok-shop`): filtros, marca visual (`PlatformMark`), botão “Comprar no TikTok Shop”, demonstrativos próprios.
- Netlify Database (Drizzle): tabelas `products` e `commissions` (`db/schema.ts`). O catálogo público junta produtos reais publicados + demonstrativos (`src/server/catalog.functions.ts`); se o banco falhar, mostra só os demonstrativos.
- Netlify Identity ativado: `/entrar` (login, recuperação), convite/recuperação processados em `AuthCallback`; `/admin` exige papel `admin`, verificado no servidor em cada server function (`requireAdmin`).
- Admin: painel com resumo por plataforma, alertas de vencimento e instruções; CRUD de produtos com link oficial validado por domínio, data de criação/vencimento e upload de imagem (Netlify Blobs, servida em `/imagens/:key`) ou URL das CDNs oficiais (`remote_images` no `netlify.toml`); comissões manuais por plataforma e status.
- Validade de links: TikTok Shop = 100 dias após a criação (não pode ser estendido); aviso 15 dias antes; vencido desativa o botão e some dos textos gerados (`src/lib/link-validity.ts`).
- Comparador de preços (`/comparador` e na página do produto) por “código de comparação”, somente com produtos reais.
- Gerador de roteiros de vídeos curtos (`/roteiros`) para TikTok, Reels e Shorts; WhatsApp da lista de ofertas do dia.
- Pendências de configuração: cadastro do Identity somente por convite e convite do primeiro administrador com papel `admin`.

## Marco 2 — Banco de dados de produtos (parcialmente concluído acima)

- ~~Tabela `products` e server functions/loaders~~ (feito).
- Sitemap gerado dinamicamente com os produtos reais.
- Script de carga inicial opcional (sem produtos demonstrativos em produção).

## Marco 3 — Área administrativa protegida (feito, exceto itens de configuração)

- **Autenticação real com Netlify Identity** (gratuito). Requisitos de configuração:
  1. Ativar o Identity no projeto.
  2. Definir cadastro como **somente por convite** (desativar inscrição pública).
  3. Convidar o e-mail do administrador e atribuir o papel `admin`.
  4. Toda server function de escrita valida o usuário e o papel `admin` no servidor — a interface sozinha nunca é considerada proteção.
- Rotas `/admin`: listar, cadastrar, editar e excluir produtos; campos de nome, categoria, plataforma, preço, descrição, destaques, tags, link de afiliado, destaque e oferta do dia.
- Upload de imagens no Netlify Blobs, servidas pelo Netlify Image CDN.
- Validação dos links de afiliado (domínios Shopee/Mercado Livre/TikTok Shop e encurtadores oficiais) — feito.

## Marco 4 — Controle de cliques

- Rota de redirecionamento `/ir/:id` que incrementa um contador agregado (sem dados pessoais) e redireciona ao link de afiliado; botões de afiliado passam a usá-la.
- Painel admin com cliques por produto, categoria, plataforma e período.

## Marco 5 — Comissões (acompanhamento manual) — tabela e painel por plataforma feitos; falta relação com cliques

- Tabela `commissions`: data, plataforma, produto (opcional), valor em centavos, status (pendente, aprovada, paga, cancelada) e observações — lançados manualmente pelo administrador a partir dos painéis das lojas.
- Painel com totais por mês e status, e relação com cliques.

## Marco 6 — Backup JSON

- Exportar produtos, comissões e contagem de cliques em um arquivo JSON versionado (`{ "versao": 1, "exportadoEm": ..., "produtos": [...], "comissoes": [...] }`).
- Importar com pré-visualização, validação (Zod) e opção de mesclar ou substituir.

## Marco 7 — Integração FinanceKR PRO

- Exportação das comissões no formato de lançamentos financeiros (data, descrição, categoria "Comissões de afiliado", valor em centavos BRL, status).
- Endpoint autenticado por chave de API somente leitura para o FinanceKR PRO consumir as comissões, quando o formato do FinanceKR PRO estiver definido.

## Marco 8 — Publicação

- Remover os produtos demonstrativos, cadastrar os produtos reais, revisar textos legais com os contatos oficiais e publicar.
