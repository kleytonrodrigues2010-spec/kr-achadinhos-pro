# KR Achadinhos PRO

**Achados inteligentes, economia de verdade.**

Site de marketing de afiliados com achadinhos da Shopee, do Mercado Livre e do TikTok Shop: dashboard com ofertas em destaque, catálogo com busca inteligente e filtros, ofertas do dia, favoritos, compartilhamento no WhatsApp, gerador de textos para redes sociais, roteiros para vídeos curtos, comparador de preços, área administrativa (Supabase Auth, e-mail e senha) com cadastro de produtos, links de afiliado com controle de validade e comissões por plataforma, temas claro/escuro e páginas de transparência (privacidade e aviso de afiliados).

> O catálogo tem 10 produtos reais com links de afiliado (seed em
> `supabase/seed.sql`) e produtos demonstrativos identificados pelo selo
> “Demonstrativo”, com preços ilustrativos e sem link real.

## Tecnologias

- React 19 + TanStack Router (SPA estática, roteamento por arquivos)
- Tailwind CSS 4 + componentes shadcn/ui (Radix)
- lucide-react (ícones), sonner (avisos)
- Hospedagem no GitHub Pages + Supabase gratuito (Auth, Database, Storage)
  — passo a passo em [MIGRACAO-GITHUB-SUPABASE.md](MIGRACAO-GITHUB-SUPABASE.md)

## Rodando localmente

```bash
pnpm install
cp .env.example .env   # preencha URL e anon key do Supabase
pnpm dev               # http://localhost:3000
```

Outros comandos: `pnpm test`, `pnpm typecheck`, `pnpm lint`.

## Páginas

| Rota | Conteúdo |
| --- | --- |
| `/` | Dashboard com destaques, ofertas do dia e categorias |
| `/catalogo` | Busca inteligente e filtros (`?q=`, `plataforma`, `categoria`, `preco`, `ordem`) |
| `/produto/:id` | Detalhes, link de afiliado, favoritar, WhatsApp |
| `/ofertas` | Ofertas do dia |
| `/favoritos` | Lista salva no navegador |
| `/gerador` | Gerador de textos para redes sociais |
| `/privacidade`, `/aviso-de-afiliados` | Páginas legais |

## Publicação

Veja [MIGRACAO-GITHUB-SUPABASE.md](MIGRACAO-GITHUB-SUPABASE.md): rodar o SQL
no Supabase, criar o usuário admin, cadastrar as variáveis no GitHub e
ativar o GitHub Pages com GitHub Actions.
