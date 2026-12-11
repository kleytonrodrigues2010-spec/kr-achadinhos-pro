# Migração: Netlify → GitHub Pages + Supabase

Guia simples para colocar o KR Achadinhos PRO no ar de graça, com o mesmo
visual, as mesmas páginas e o admin com e-mail e senha.

## Como ficou

- **GitHub / GitHub Pages**: guarda o código e publica o site (grátis, sem
  créditos que acabam). O site é estático: o build gera a pasta `dist` e um
  `404.html` igual ao `index.html`, para rotas como `/catalogo` e
  `/produto/...` funcionarem.
- **Supabase gratuito**: faz o que o GitHub Pages não faz sozinho —
  - **Auth**: login do admin com e-mail e senha (página `/entrar`);
  - **Database**: tabelas `products` e `commissions`;
  - **Storage**: bucket `product-images` para as imagens enviadas no painel.
- **Segurança (RLS)**: qualquer visitante lê só produtos **publicados**.
  Cadastrar/editar/excluir produto e ver comissões: só o usuário admin.
  A chave `anon` pode ficar no site; **nunca** coloque a `service_role` no
  código nem no GitHub.
- Sem Supabase configurado, o site público mostra os 10 produtos reais de
  reserva (`src/data/seed-products.ts`) e o admin avisa que falta configurar.

## Passo a passo para publicar

### 1. Supabase

1. Entre no seu projeto em supabase.com (ou crie um gratuito).
2. Abra **SQL Editor**, cole todo o conteúdo de
   `supabase/migrations/20261211000000_init.sql` e clique em **Run**.
3. Ainda no SQL Editor, cole `supabase/seed.sql` e clique em **Run**
   (cadastra os 10 produtos reais; pode rodar de novo sem duplicar).
4. Vá em **Authentication → Users → Add user** e crie o usuário admin com
   seu e-mail e uma senha forte. Marque o e-mail como confirmado, se a opção
   aparecer.
5. Volte ao **SQL Editor** e libere esse e-mail como admin (troque pelo seu):

   ```sql
   insert into public.admin_users (email) values ('seu-email@exemplo.com')
   on conflict (email) do nothing;
   ```

6. Em **Authentication → Providers → Email**, desligue o cadastro público
   (“Allow new users to sign up”), para só existir o seu usuário.
7. Em **Project Settings → API**, copie a **Project URL** e a chave
   **anon public**. São os valores de `VITE_SUPABASE_URL` e
   `VITE_SUPABASE_ANON_KEY`.
8. Em **Authentication → URL Configuration**, coloque a URL final do site
   (ex.: `https://kleytonrodrigues2010-spec.github.io/kr-achadinhos-pro/`)
   em **Site URL** e também em **Redirect URLs** (para a recuperação de
   senha funcionar).

### 2. GitHub

1. Crie um repositório público chamado `kr-achadinhos-pro` (ou outro nome;
   o workflow detecta o nome sozinho para o caminho do Pages).
2. Envie este código para a branch `main`.
3. Em **Settings → Secrets and variables → Actions → Variables**, cadastre:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Em **Settings → Pages**, em **Build and deployment → Source**, escolha
   **GitHub Actions**.
5. Na aba **Actions**, rode **Publicar no GitHub Pages** (ou faça um push
   na `main`). Ao terminar, o site fica em
   `https://SEU-USUARIO.github.io/kr-achadinhos-pro/`.

Se mudar o nome do repositório ou usar domínio próprio, ajuste também
`public/robots.txt`, `public/sitemap.xml` e, localmente, `VITE_SITE_URL` /
`VITE_BASE_PATH` no `.env` (veja `.env.example`). No GitHub Actions o
caminho base e a URL já são montados a partir do repositório.

### 3. Conferir depois de publicar

1. Abra o site e veja os 10 produtos reais com os botões de compra.
2. Entre em `/entrar` com seu e-mail e senha e abra `/admin`.
3. Edite um produto, salve e confira no catálogo.
4. Envie uma imagem pelo formulário de produto e veja se aparece.
5. Saia da conta e confirme que `/admin` volta para `/entrar`.

## Rodando no computador

```bash
pnpm install
cp .env.example .env   # preencha URL e anon key do Supabase
pnpm dev               # http://localhost:3000
pnpm test
pnpm typecheck
pnpm build             # gera dist/ + dist/404.html
```

## Observações

- As comissões por venda confirmadas (lâmpada R$ 8,90, esmaltes R$ 3,19,
  camiseta R$ 3,30) estão anotadas no seed, mas **não** foram lançadas na
  tabela de comissões, porque ainda não são ganhos recebidos.
- Links do TikTok Shop vencem em 100 dias (20/03/2027 para os atuais).
  O painel avisa 15 dias antes e o botão desativa no vencimento.
- O projeto gratuito do Supabase pode pausar após dias sem uso; basta
  entrar no painel e reativar (grátis). Usar o site/admin mantém ele ativo.
- Produtos demonstrativos continuam no catálogo, como antes, com o selo
  “Demonstrativo”. Remova-os quando quiser, em `src/data/fixtures.ts`.
