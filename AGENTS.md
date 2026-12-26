# AGENTS.md

KR Achadinhos PRO — site de marketing de afiliados (Shopee, Mercado Livre e TikTok Shop; catálogo e comissões também aceitam Amazon) em **português brasileiro**, valores em **reais**. React 19 + TanStack Router (SPA estática) + Tailwind 4, hospedado no GitHub Pages, com Supabase gratuito (Auth/Database/Storage). Ver MIGRACAO-GITHUB-SUPABASE.md.

**Continue a partir do [PLAN.md](PLAN.md).** Prontos: Marco 1 (vitrine), TikTok Shop, banco (produtos/comissões), login e área admin — migrados do Netlify para GitHub Pages + Supabase em 11/12/2026 (publicação pendente de configuração). Próximos: sitemap dinâmico, Marco 4 (cliques), Marco 6 (backup).

## Estrutura

```
public/                 favicon.svg, robots.txt, sitemap.xml (estático por enquanto)
supabase/               migrations SQL (tabelas, RLS, bucket), seed.sql e seed-products.json (10 produtos reais)
src/lib/data.ts         catálogo, admin, comissões, login e upload via Supabase (RLS protege os dados)
src/lib/supabase.ts     cliente público do Supabase (anon key; nunca service_role)
src/
  data/fixtures.ts      Categorias, plataformas (com preposição "na/no"), faixas de preço e produtos demonstrativos
  lib/link-validity.ts  Vencimento dos links (TikTok Shop: 100 dias; aviso 15 dias antes)
  lib/allowed-urls.ts   Domínios oficiais aceitos para links de afiliado e imagens
  lib/compare.ts        Comparador de preços (somente produtos reais com o mesmo compareGroup)
  lib/video-script.ts   Roteiros de vídeo curto (TikTok, Reels, Shorts)
  lib/product-input.ts  Schemas Zod do cadastro de produto/comissão
  lib/types.ts          Modelo de dados (Product, Category…) — preço em centavos (priceCents)
  lib/search.ts         Busca inteligente (normalização, sinônimos, prefixo, todas as palavras) e filtros
  lib/share.ts          Texto de divulgação por rede/tom, URL do WhatsApp, SITE_URL
  lib/seo.ts            pageHead(): title, description, OG, canonical, noindex
  lib/format.ts         formatBRL(), normalize()
  hooks/use-favorites.ts Favoritos em localStorage via useSyncExternalStore (SSR-safe)
  hooks/use-theme.ts    Tema claro/escuro; script inline no <head> evita "piscar" (escuro é o padrão)
  components/           logo (SVG KR + sacola + raio), header, footer, product-card, product-visual, botões de afiliado/favorito/WhatsApp
  routes/               index, catalogo, produto.$id, ofertas, favoritos, gerador, roteiros, comparador, privacidade, aviso-de-afiliados, entrar, admin.*
```

## Convenções e decisões

- Cores da marca são variáveis em `src/styles.css` (`--brand-*`, `--highlight`, `--gold`); use classes `bg-navy`, `text-neon`, `text-gold`, `text-highlight` em vez de cores cruas. `text-highlight` é ciano escuro no tema claro (contraste) e neon no escuro.
- **Nunca invente** preços, descontos, avaliações, comissões ou links de afiliado. Produtos de exemplo têm `isDemo: true`, `affiliateUrl: null`, recebem o selo "Demonstrativo", "Valor ilustrativo" e `noindex`.
- `AffiliateButton` ("Comprar na Shopee/no Mercado Livre/no TikTok Shop") fica desativado quando `affiliateUrl` é nulo ou o link venceu; links reais usam `rel="sponsored noopener noreferrer"`. No Marco 4 ele deve apontar para a rota de redirecionamento com contagem de cliques.
- Páginas públicas leem produtos via `getCatalog()` no loader (reais publicados + demonstrativos). Nunca importe `products` de `fixtures.ts` em rotas.
- Sem coleta automática (scraping) de preços: tudo é cadastrado manualmente no admin.
- Textos gerados sempre incluem o aviso de link de afiliado.
- Filtros do catálogo vivem na URL (`validateSearch`), para serem compartilháveis e indexáveis.
- Imagens são URLs diretas (CDNs oficiais ou bucket product-images do Supabase Storage), sem CDN de imagens do Netlify.
- Leia `localStorage` só no cliente (useSyncExternalStore/useEffect).
- Área admin: **Supabase Auth** (e-mail e senha). A proteção real é o **RLS**: leitura pública só de produtos publicados; escrita e comissões só para admin (allowlist admin_users protegida por RLS e identidade confirmada via kr_private.is_admin(); metadados do cliente não concedem acesso). Persistência: Supabase Database + Storage.
- Sem serviços pagos.

## Comandos

`pnpm dev`, `pnpm test` (testes em `src/lib/search.test.ts` e componentes), `pnpm typecheck`, `pnpm lint`.
