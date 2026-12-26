# KR Achadinhos Bridge PRO — versão de revisão
Data da auditoria: 22/12/2026. Não publicado em produção.

## Uso
- A rota estática `/kr-achadinhos-pro/bridge/` será servida pelo mesmo GitHub Pages, após implantação autorizada. Ela tem manifesto, ícones e service worker de escopo restrito. Offline, abre a interface; sincronizar e publicar exige conexão.
- Entre com o administrador existente. A sessão é mantida só na memória; não salvamos senha ou token no armazenamento local. Sem configuração é possível experimentar em modo demonstração, sem rede para a API e sem gravar produtos.
- Cole um link HTTPS por linha. TXT e TSV são aceitos (até 5 MB por arquivo; divida arquivos maiores). TSV sem cabeçalho: link, nome real, preço em reais (19,90 ou 19.90), categoria, data de geração AAAA-MM-DD e URL de imagem opcional. Não use separador de milhar.
- O lote é dividido em grupos de 100. Links são mantidos integralmente; URL idêntica é deduplicada na entrada e no banco. Não se segue redirecionamentos para descobrir IDs de produtos: links diferentes para um mesmo produto podem requerer revisão.
- Complete nome, preço, categoria e data. As informações devem ser obtidas de modo autorizado pelo afiliado; domínio reconhecido não prova comissão nem disponibilidade. Confirme individualmente ou em massa os dados completos, salve, selecione, revise a lista e confirme a publicação.
- A RPC insere apenas na tabela products existente e não sobrescreve registros; histórico persiste em kr_bridge_queue. Cada lote é transacional. Uma falha de rede pode deixar lotes anteriores concluídos: atualize a fila antes de tentar novamente.
- Não há scraping, APIs de afiliados ligadas, publicação no Instagram, integrações pagas, publicação agendada ou automação por comando do ChatGPT nesta versão. O operador pode inserir dados exportados dos painéis oficiais por TSV. O próximo passo é conectar os provedores oficialmente autorizados, no backend, sem expor segredos.

## Auditoria
- GitHub main: React/Vite/TanStack Router; deploy Pages por push apenas em main ou workflow_dispatch. A vitrine combina produtos publicados da tabela products com produtos de reserva em src/data/seed-products.ts. O build do Bridge incorpora os 162 links de reserva para conferência local, sem alterá-los.
- Supabase catálogo olmgjuwhoofxvyypnmnp: ACTIVE_HEALTHY; 10 produtos (3 Mercado Livre, 3 Shopee, 2 TikTok Shop, 2 Amazon); 1 registro admin; nenhum grupo de URL exatamente duplicada. RLS ativa; is_admin() confere admin_users. O esquema de produção diverge da migração da main: usa mercadolivre, aceita Amazon, e preço é nullable. O SQL proposto amplia o CHECK para mercado-livre sem alterar linhas antigas; o Bridge exige preço válido e usa a grafia canônica que o site espera. Não executamos SQL de instalação.
- Supabase separado askkhthpplwfzvmmsztj: ACTIVE_HEALTHY, kr_bot_drafts existe. Não aplicar SQL do Bridge nele.
- Cloudflare /health?check=v2: revision instagram-diagnostic-v3, storageMode dedicated, storageConfigured true, enabled false, integrationValidationEnabled true, shopeeConfigured false, instagramConfigured true, instagramInsightsConfigured true, siteAutoPublish false, instagramAutoPublish false. Isso confirma presença de configuração, não conexão efetiva nem permissões externas. Nenhuma flag modificada.
- Advisors existentes: touch_updated_at com search_path mutável, is_admin() SECURITY DEFINER executável por anon/authenticated, proteção de senha vazada desativada. Revisar separadamente; não alterar políticas existentes nesta PR. A fila nova tem RLS e exige auth.uid, is_admin e proprietário da fila; anon não recebe acesso. RPC SECURITY INVOKER, sem permissão anon.

## Implantação proposta (somente após aprovação)
1. Conferir que as variáveis GitHub Pages VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY apontam ao catálogo (o build recusa outras URLs e não copia service_role). Não enviar chaves privadas.
2. Fazer backup/exportação de products e políticas atuais e validar docs/bridge/install.sql em ambiente de teste com esquema equivalente. Confirmar grants e testes RLS com usuários anon, não admin e admin; testar corrida/duplicatas, publicação e rollback. A migração não faz parte de instalação automática.
3. Aplicar SQL no catálogo mediante autorização, verificando índice único e políticas; rodar smoke test sem publicação real.
4. Fazer merge da PR somente com aprovação, revisar workflow de Pages, abrir /bridge/ e testar login/instalação PWA. Publicar um único produto legítimo de teste mediante confirmação; verificar vitrine anônima e link original.
5. Pausa/rollback: não aplicar ou reverter a versão do site; não apagar a fila nem produtos já existentes. Caso seja preciso reverter o CHECK ou índice, revisar as linhas novas primeiro (não remover dados automaticamente).

## Testes executáveis
`node --test bridge-tests/core.test.mjs`: testes unitários e transporte HTTP simulado, sem acessar produção. Testam plataforma, domínio falso, preservação de URL, deduplicação, preço, TSV, vencimento, imagem, lotes, autorização, envio autenticado e paginação.
A validação do SQL contra banco de teste, do build integral e a integração real com login/publicação permanecem pendentes. A demonstração não comprova conexão real.

### Revisão da integração e permissões (22/12/2026)
A consulta somente leitura ao catálogo real confirmou 10 produtos, zero URLs exatamente duplicadas, RLS ativa e ausência de GRANT SELECT para anon/authenticated e INSERT para authenticated. A instalação proposta agora concede apenas SELECT (visitantes veem publicados pela política existente) e INSERT a authenticated (a política existente autoriza somente administradores). A instalação aborta caso as políticas auditadas tenham mudado. Não altera produtos já cadastrados nem executa o SQL automaticamente.
O workflow `.github/workflows/bridge-review.yml` executa testes Node, migração e verificações de segurança em um PostgreSQL 17 descartável, além da compilação integral sem credenciais. Não usa o banco de produção nem publica o site. A fixture simula as permissões ausentes encontradas no catálogo ativo.

## Lote de revisão de 22/12/2026
O arquivo `lotes/moda-intima-bem-estar-2026-12-22.tsv` contém 34 links de afiliados (17 Shopee, 17 Mercado Livre), com nomes e preços coletados nos painéis e categorias existentes. É um arquivo de revisão administrativa, não uma importação automática. Os testes locais conferiram a estrutura, os valores positivos, a preservação exata das URLs, a divisão por plataforma e a ausência de URLs iguais no catálogo de reserva. Os destinos, preços/estoque atuais, imagens e duplicidade por identidade do produto ainda precisam de conferência. Os produtos com preço no Pix têm essa condição indicada no nome. Não publicar este lote até o proprietário decidir se ele deve entrar na vitrine geral ou em área separada; o Bridge atual não implementa verificação de idade dos visitantes.

## Transferência local para KR Growth Studio (26/12/2026)

Selecione até 100 produtos reais, comuns e completos na fila autenticada e use **Exportar para Growth Studio**. O JSON versionado preserva link original e apenas os campos necessários; produtos de demonstração, restritos, incompletos e fora do piloto não são incluídos. A confirmação do Bridge não é herdada: o Studio exige reconferência de preço, características, comissão, direitos e canal. Nenhuma RPC de publicação é chamada pelo botão. A integração fica nesta PR separada e não resolve seus conflitos com main; não aplicar SQL nem mesclar sem revisão.
