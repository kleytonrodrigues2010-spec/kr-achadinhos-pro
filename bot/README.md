# KR Achadinhos BOT PRO

Um Worker independente do site React/GitHub Pages, com quatro módulos: radar, validação e catálogo, fila de publicação e diagnóstico. Sem scraping; usa somente APIs oficiais autorizadas. Nenhuma contratação paga é necessária para os testes locais. A execução real depende das cotas e permissões de cada plataforma.

## Implantação inicial (Cloudflare Workers Free)

1. No [painel Cloudflare](https://dash.cloudflare.com/), abra Workers & Pages > Create application > GitHub. Conecte apenas o repositório `kleytonrodrigues2010-spec/kr-achadinhos-pro`.
2. Escolha o Worker **kr-achadinhos-bot**, que é separado do site existente. Para a primeira implantação, use a branch `codex/kr-achadinhos-bot`, diretório raiz `bot`, comando de build `node --test worker.test.mjs` e deploy `npx --yes wrangler deploy`. Depois de revisar e integrar a PR, poderá usar `main`. Não prossiga se a tela exigir contratação paga.
3. Mantenha as cinco variáveis de controle do `wrangler.jsonc` em `false`. Verifique o endereço gerado pelo painel com o caminho `/health`: o retorno deve ter `enabled: false`, `siteAutoPublish: false` e `instagramAutoPublish: false`. Não há endpoint público para disparar trabalho.
4. Para este projeto, use o Supabase **exclusivo kr-achadinhos-bot** (`askkhthpplwfzvmmsztj`). A preparação é `bot/dedicated-storage.sql`; não aplique a migração do catálogo existente neste banco. O modo isolado grava exclusivamente `kr_bot_drafts` e não publica.
5. Em Settings > Variables and Secrets do Worker, configure:

| Nome | Origem |
| --- | --- |
| `SUPABASE_URL` | URL HTTPS do projeto exclusivo kr-achadinhos-bot |
| `SUPABASE_SECRET_KEY` (secret) | Nova chave secreta do Supabase (`sb_secret_…`), exclusiva do servidor |
| `SHOPEE_APP_ID` | [Portal Open API Shopee](https://affiliate.shopee.com.br/open_api) |
| `SHOPEE_APP_SECRET` (secret) | Mesmo portal, depois da autorização |
| `INSTAGRAM_USER_ID` | ID da conta profissional @krachadinhospro |
| `INSTAGRAM_ACCESS_TOKEN` (secret) | Token autorizado pela Meta para o fluxo configurado. Login unificado/SUAT: confira instagram_basic e instagram_content_publish; Instagram Login clássico: instagram_business_basic e instagram_business_content_publishing. |
| `INSTAGRAM_API_HOST` | graph.facebook.com para o fluxo de login unificado/SUAT desta implantação; graph.instagram.com para Instagram Login clássico. Confirme com leitura real de perfil antes de usar. |

Nunca coloque segredos no código, em variáveis VITE, no GitHub ou em conversas. A rota /health informa presença de configuração, não validade dos tokens nem conexão real. Durante a preparação (BOT_ENABLED=false), abra /health/storage para uma consulta GET com limite zero, sem retornar registros nem fazer gravações. storageConnection=connected confirma apenas acesso à tabela kr_bot_drafts no banco exclusivo (products no modo legado), não as funções SQL, a permissão de escrita ou a identidade do projeto. unauthorized indica credencial/permissão recusada; catalog_missing indica catálogo não encontrado; catalog_incompatible indica estrutura ou solicitação incompatível; rate_limited indica limite da API; request_failed indica falha na preparação ou transporte da solicitação; unavailable indica outra resposta de erro do servidor. Não execute a rota em ciclos automatizados. A rota é desativada quando BOT_ENABLED=true. A chave nova tem prioridade e é enviada apenas no cabeçalho `apikey`; `SUPABASE_SERVICE_ROLE_KEY` (secret) é aceito temporariamente como fallback para instalações legadas. Não use a senha do banco nem a chave publicável. A configuração `keep_vars: true` preserva variáveis de texto adicionadas pelo painel em futuros deploys; as flags de controle continuam explicitamente em `false` no arquivo. Confira o estado de produção após implantar.

## Validação real antes de publicar

- Habilite somente `BOT_ENABLED`, mantenha `AUTO_PUBLISH_SITE`, `SHOPEE_VALIDATED`, `AUTO_PUBLISH_INSTAGRAM` e `INSTAGRAM_VALIDATED` em false. O agendamento ocorre nos minutos 7 e 37 (48 execuções/dia). Confirme os logs e os rascunhos da Shopee no painel administrativo; não haverá fila nem envio de mídia ao Instagram nessa fase. Se as credenciais do Instagram estiverem presentes, é realizada apenas a leitura do ID e nome de perfil.
- Compare preço, disponibilidade, imagens, link comissionado e validade dos rascunhos com dados reais. Confirme os campos GraphQL autorizados e a assinatura na documentação logada da Shopee. Não ative a publicação se a consulta retornar erro. Confira a política RLS usando sessão anônima e confirme que os rascunhos e ofertas vencidas não aparecem no catálogo. Teste também a edição manual de produtos.
- A validação do perfil não comprova permissão de publicação. Confirme escopos, direitos de uso das imagens, versão da API, link da bio e autorização da conta. Uma publicação real de teste exige aprovação específica.
- Somente após validação real e autorização do responsável, o site pode receber novas ofertas automaticamente com `SHOPEE_VALIDATED=true` **e** `AUTO_PUBLISH_SITE=true`. Os rascunhos existentes dependem de aprovação manual. O Instagram exige `INSTAGRAM_VALIDATED=true` **e** `AUTO_PUBLISH_INSTAGRAM=true`. Sem ambos os controles de cada canal, não há sua publicação automática.
- Para pausar tudo, faça novo deploy com `BOT_ENABLED=false`. As flags no arquivo são intencionalmente desligadas; não faça deploy de uma configuração antiga com flags ativas. O status público informa as permissões efetivas, sem mostrar segredos.

## Limites e comportamento

- Consulta uma categoria por execução, valida preço único, desconto mínimo de 10%, comissão positiva, origem de imagem/link e validade, e importa até cinco ofertas dentre os resultados recebidos.
- Usa ID estável de loja/produto, rejeita registros válidos conflitantes do mesmo ID e links ambíguos entre IDs (ignora fragmentos de URL). Prioriza desconto informado pela API, depois comissão, preço menor e ID; não compara histórico de preços nem garante menor preço do mercado. Links de ofertas importadas expiram em até 12 horas sem renovação. O catálogo manual não deve sofrer alteração.
- A fila Instagram tem um registro por produto, limite configurável de 1 a 4 novas reservas por 24 horas (3 por padrão), foto JPEG oficial e aviso de afiliado. Erros de confirmação exigem revisão manual, sem repetição automática. Consulte a tabela `kr_bot_instagram_posts`.
- Mercado Livre e TikTok Shop continuam em cadastro manual até confirmação de APIs de afiliados acessíveis para esta conta.
- Acompanhe [cotas Cloudflare](https://developers.cloudflare.com/workers/platform/limits/) e [preços](https://developers.cloudflare.com/workers/platform/pricing/). Não use upgrades, serviços pagos ou novos Workers sem necessidade. Limites do Supabase e das APIs devem ser conferidos nas respectivas contas.

## Testes

Na raiz do repositório: `node --test bot/worker.test.mjs`. Os testes usam respostas simuladas, sem acessar contas ou publicar conteúdo. Para testes de agendamento local com o Wrangler: `npx wrangler dev --test-scheduled` no diretório bot. A migração SQL e credenciais devem ser testadas no ambiente autorizado; os testes Node não comprovam funcionamento real das APIs.


## KR Growth — planejamento orgânico com roteiros (versão local)

O módulo `growth.mjs` é independente do Worker e não usa rede, credenciais, seguidores artificiais, mensagens em massa nem publicação automática. Gera sete rascunhos educativos em português, com formato, tema, chamada para ação, aviso de afiliados e checklist de revisão. Cada rascunho inclui cenas de Reel, slides de carrossel ou quadros de Stories, dicas específicas por tema, orientação visual e legenda pronta para revisão. Não inventa ofertas, descontos ou métricas.

Exemplo na raiz do repositório:

```sh
echo '{"startDate":"2026-12-20","metrics":[]}' | node bot/growth.mjs
```

Para gerar um calendário legível com roteiros e legendas para copiar e revisar manualmente:

```sh
echo '{"startDate":"2026-12-21","metrics":[]}' | node bot/growth.mjs --markdown > calendario.md
```

O calendário não inclui vídeos ou imagens produzidos, nem agenda publicações; o aviso de publicidade deve ser incluído de forma visível quando aplicável. Também aceita um caminho de arquivo JSON como argumento. `startDate` é a data local inicial AAAA-MM-DD. `metrics` é opcional: dados agregados de publicações reais, exportados ou anotados no painel oficial, em um mesmo período comparável. Cada registro contém `postId` (identificador da publicação, não de seguidor), `format` (reel, carrossel ou stories), `reach`, `saves`, `shares`, `profileVisits`, `linkClicks`. Alcance, salvamentos e compartilhamentos são obrigatórios. Visitas ao perfil e cliques são opcionais (nulos quando indisponíveis); não invente zeros. O módulo exige três posts e alcance somado de pelo menos 300 para cada um de dois formatos antes de sugerir um teste de conteúdo baseado em salvamentos e compartilhamentos. É uma heurística exploratória, não previsão nem garantia de alcance. O alcance somado não representa pessoas únicas na semana.

A conexão oficial está preparada em um módulo separado (abaixo); falta autorização real e interface administrativa. Nenhum conteúdo é enviado; a leitura programada fica desabilitada por padrão. A execução CLI é local, sem instalar dependências. As flags de publicação continuam desligadas.

## KR Growth — consulta manual do Instagram Insights

O módulo local `growth-insights.mjs` consulta apenas a conta profissional @krachadinhospro com Instagram Login, por GET. Configure no ambiente local seguro `INSTAGRAM_USER_ID`, `INSTAGRAM_API_VERSION` (versão autorizada pelo aplicativo Meta) e `INSTAGRAM_INSIGHTS_ACCESS_TOKEN` (token separado, com instagram_business_basic e instagram_business_manage_insights, sem solicitar permissão de publicar). Nunca compartilhe o token em mensagens ou no GitHub.

Na raiz: `node bot/growth-insights.mjs > metricas.json`, depois `node bot/growth.mjs metricas.json`. Não versione os dados exportados. O módulo coleta até 20 mídias listadas, sem seguir paginação; aceita Reels e carrosséis com 2–30 dias de idade, e exclui métricas indisponíveis ou incompletas. São valores acumulados, não comparações causais nem pessoas únicas somadas. Stories e cliques não são coletados nesta versão. A CLI permanece manual; o núcleo compartilhado pode ser consultado pelo Worker somente na validação opt-in descrita abaixo. A autorização real e a disponibilidade dos campos devem ser confirmadas com a conta profissional antes de uso regular. [Documentação oficial](https://developers.facebook.com/documentation/instagram-platform/reference/instagram-media/insights).

## Banco exclusivo: modo rascunho

A URL `https://askkhthpplwfzvmmsztj.supabase.co` seleciona automaticamente o armazenamento isolado. `dedicated-storage.sql` cria a tabela privada `kr_bot_drafts` e a função de ingestão `kr_bot_stage_shopee`; não execute no banco FinanceKR. A tabela tem RLS e o acesso é somente do servidor. Nenhuma oferta é transferida ao catálogo público nem ao Instagram, mesmo se flags forem ligadas. Ofertas expiradas ficam registradas e não podem ser tratadas como válidas; a revisão e importação manual ainda serão desenvolvidas. A rota /health/storage testa a tabela sem ler registros. O modo legado não é usado nesta instalação. Valide primeiro a conexão real e a API Shopee, mantendo todas as flags false.

### Diagnóstico de conexão v3

A configuração versionada fixa o endereço público do projeto exclusivo e o modo `dedicated`, impedindo que uma URL de outro projeto receba a credencial. O segredo `SUPABASE_SECRET_KEY` continua exclusivamente na Cloudflare, não no repositório. `GET /health/storage` durante a pausa inclui a revisão `storage-diagnostic-v3`, o modo de armazenamento e um estado: `connected`, `not_configured`, `configuration_invalid`, `request_timeout`, `request_failed`, `unauthorized`, `catalog_missing`, `catalog_incompatible`, `rate_limited` ou `unavailable`. Não retorna os valores de configuração ou mensagens internas. Nunca habilite o agendamento nem publicações apenas por visualizar a revisão; confirme primeiro `connected`.

### Diagnóstico v4 — compatibilidade Cloudflare

O Worker usa `redirect: manual` para não seguir redirecionamentos e invoca o fetch global no contexto correto. A revisão v4 retorna `unexpected_redirect` se o banco redirecionar a solicitação, sem transmitir a chave ao destino do redirecionamento. A data de compatibilidade fica inalterada. Aguarde `storageConnection: connected` antes de qualquer ativação.

## Validação programada das integrações (sem publicação)

Com o bot **pausado**, configure as credenciais reais nos segredos de execução da Cloudflare somente depois da autorização oficial. A variável `BOT_VALIDATE_INTEGRATIONS` permanece `false` no GitHub. Após configurar as credenciais, pode ser ligada temporariamente no painel para executar no próximo agendamento, mantendo `BOT_ENABLED=false` e todas as permissões de publicação desligadas. Não existe rota pública para disparar essa validação. O cron registra apenas resultados agregados no log: `storage`, `storageRpc` (lote vazio, sem gravar dados), `shopee` (consulta assinada e quantidade de ofertas elegíveis) e `instagram` (somente verifica ID/nome do perfil). A confirmação de perfil não prova permissão de publicar nem acessar Insights. Não grava ofertas, não publica, não altera validações automaticamente. Desabilite a variável após conferir os resultados. A tabela exclusiva foi testada em transação com rollback (inserção, duplicata de ID/link e recusa de vencido); nenhum registro de teste persistiu.

## Painel offline do KR Growth

Abra `bot/growth-panel.html` em um navegador local (baixe o arquivo HTML do GitHub). Não exige hospedar, cadastrar conta ou informar tokens. Esta interface é separada do painel administrativo do site e do Worker de produção; não publica nem consulta APIs. É possível gerar sete rascunhos por data, conferir roteiros, copiar legendas, marcar revisão e registrar métricas reais manualmente. O painel mantém dados apenas durante a sessão: exporte o JSON antes de fechar ou recarregar e importe-o para restaurar métricas e revisões. O calendário Markdown exporta os rascunhos, não o estado dos checklists (que fica no JSON). Não inclua dados pessoais ou chaves de API nos arquivos.

O gerador usa o mesmo `growth-core.mjs` da CLI. Após editar o núcleo ou `growth-panel.template.html`, execute `node bot/build-growth-panel.mjs` para regenerar o HTML autônomo. O comando `node bot/build-growth-panel.mjs --check` valida que a versão gerada não divergiu.

## Radar e Instagram Insights v2

A seleção favorece economia informada pela API em vez de comissão. O radar não tenta inferir descontos históricos, popularidade ou estoque, não consulta lojas por scraping e mantém o limite de cinco rascunhos por execução. A consulta Shopee real continua condicionada à autorização da conta.

Para a conta profissional @krachadinhospro, após autorização no Meta for Developers, configure no Worker o segredo de execução **INSTAGRAM_INSIGHTS_ACCESS_TOKEN** (não o token de publicação), o ID e a versão da API que o app suporta. Com o bot pausado e ambas as publicações desabilitadas, habilite temporariamente BOT_VALIDATE_INTEGRATIONS e BOT_VALIDATE_INSTAGRAM_INSIGHTS. A validação lê o perfil, até cinco mídias e métricas disponíveis, sem gravar dados, publicar, seguir redirects/paginação ou alterar flags. O log contém apenas instagramInsights (not_configured, validation_failed, no_eligible_data ou insights_verified) e, quando disponível, insightsSample (número de mídias com as três métricas). Uma lista vazia não comprova permissão de Insights; erro não prova ausência de permissão. Desligue ambas as flags após o próximo cron. Para alimentar o painel local, use o comando manual de exportação descrito acima. Nenhuma credencial ou permissão real foi testada pelos testes Node.


### Diagnóstico Instagram v3
A configuração atual usa graph.facebook.com como candidato para o token de usuário do sistema obtido pelo login unificado. O host é restrito aos dois domínios oficiais; não há fallback automático nem redirecionamento. O módulo Insights separado passou a aceitar o host configurado (ver seção seguinte). A revisão instagram-diagnostic-v3 registra somente motivo fixo, HTTP status e códigos numéricos da Meta quando disponíveis; nunca registra mensagem bruta, token, URL, perfil ou corpo de erro. Após implantar, confira /health; habilite temporariamente apenas BOT_VALIDATE_INTEGRATIONS e consulte o próximo cron (minutos 7 e 37). Desabilite essa flag após ler o resultado. Um perfil confirmado não comprova autorização para publicar. O código da Meta precisa ser interpretado no contexto da permissão, da conta e do token. Nenhuma credencial real foi usada pelos testes locais.

### Insights — login unificado v1
O módulo de leitura agora usa INSTAGRAM_INSIGHTS_API_HOST (se definido), senão INSTAGRAM_API_HOST, senão o host clássico graph.instagram.com. Para a instalação atual com login unificado, INSTAGRAM_API_HOST=graph.facebook.com. Apenas os dois hosts oficiais são aceitos. Use o segredo separado INSTAGRAM_INSIGHTS_ACCESS_TOKEN autorizado com instagram_manage_insights; o token de publicação anterior não é substituído nem usado para métricas. No modo clássico, use a permissão instagram_business_manage_insights apropriada. Tokens não entram no Wrangler, no GitHub ou nos logs. A revisão de Insights aparece em /health como unified-login-v1. O diagnóstico do cron mostra apenas etapa, motivo fixo, HTTP status e códigos numéricos quando disponíveis; no_eligible_data indica que a amostra não contém mídia com métricas completas, e não confirma a permissão de Insights. A configuração de logs já habilitada pelo responsável fica versionada, com rastreamentos desligados. As flags de validação e publicação continuam falsas por padrão. Após comprovar a implantação, ligue temporariamente BOT_VALIDATE_INTEGRATIONS e BOT_VALIDATE_INSTAGRAM_INSIGHTS, mantendo BOT_ENABLED=false; após o cron, desligue ambas. Não há ação de escrita ou publicação.

## Conferência da Open API e preço de variantes — 27/12/2026

A documentação oficial autenticada (https://affiliate.shopee.com.br/open_api/document?type=overview, https://affiliate.shopee.com.br/open_api/document?type=authentication e https://affiliate.shopee.com.br/open_api/document?type=request_response) confirma o endpoint GraphQL, POST JSON e assinatura SHA256 sobre AppID + timestamp + corpo exato + segredo. O catálogo de operações documenta consulta de ofertas, geração de links e relatórios de conversão/validação. O limite publicado é 8.000 chamadas/hora, mas este Worker mantém sua cadência reduzida; não interpretar o limite como autorização para ligar tarefas ou ampliar consultas.

Em uma inspeção manual de anúncio, o preço mínimo correspondia ao kit de 2 peças (R$ 12,30) e o título mencionava 3 peças, cuja variante custava R$ 16,30. O campo legado `price` está marcado para remoção na documentação de `productOfferV2`; `priceMin` e `priceMax` representam os extremos. O radar já recusa faixas diferentes porque o catálogo atual só representa preço único. Adicionado teste de regressão com dados fictícios para preservar essa trava. Nenhuma disponibilidade, histórico de desconto, direito de mídia ou comissão efetivamente atribuída deve ser inferida da API.

A conta ainda mostra “Aplicar” e não demonstra credenciais emitidas: nenhuma solicitação submetida, teste externo, configuração de segredo, habilitação de flag, migração, merge, deploy ou publicação. Quando o titular autorizar e o acesso oficial estiver aprovado, validar a consulta com `BOT_ENABLED=false` e todas as publicações desligadas, usando apenas segredos de servidor; desligar a flag temporária de diagnóstico após o teste. Não registrar credenciais ou resultados sensíveis em GitHub.


### Diagnóstico de elegibilidade Shopee v3 (proposto após validação real)

Depois da resposta real em produção com 12 ofertas recebidas e zero normalizadas, esta revisão acrescenta somente um histograma `shopeeRejections` ao log de validação. Cada oferta descartada é classificada pelo **primeiro** motivo de rejeição: ID/nome, preço inválido, faixa de preço, desconto inválido ou abaixo de 10%, comissão, link, imagem ou período de validade. O total das contagens corresponde a `receivedOffers - normalizedOffers`; não inclui exclusões posteriores por duplicatas ou limite de seleção. Nenhum nome, ID, URL, valor bruto ou segredo é registrado. As regras existentes, a assinatura, o limite de consultas, o modo dedicado e as flags de publicação permanecem inalterados. A revisão `eligibility-reasons-v3` deve aparecer no endpoint de saúde depois de uma implantação aprovada. Somente com dados reais do próximo cron será possível concluir quais filtros impediram a normalização; a revisão não promete ofertas elegíveis e não publica nada.


### Radar comercial privado v4 (atualização nº 11)

A execução real de 29/12/2026 retornou 12 ofertas, todas rejeitadas primeiro por `discountBelowMinimum`. A revisão `commercial-radar-v4` mantém a seleção de preço único, IDs, validade, links HTTPS oficiais, imagem e comissão positiva. No fluxo **dedicado** apenas, valores numéricos explícitos de `priceDiscountRate` no intervalo 0–100 são mantidos como recebidos, sem multiplicar frações, arredondar, inferir preço anterior ou transformar null/booleano/campo vazio em zero. Os intervalos internos são: 30–100 `superOffer`, 10–<30 `priorityOffer`, 5–<10 `reviewPick`, 0–<5 `reviewOnly`; os dois últimos são somente revisão manual. A escala precisa ser conferida na documentação oficialmente autenticada e a promoção confirmada na loja antes de qualquer divulgação de percentuais; nenhuma classificação interna comprova desconto histórico ou estoque.

A validação programada conserva o lote RPC vazio, sem gravar produtos. Os contadores mostram `receivedOffers`, `normalizedOffers` (inclusive revisão), `eligibleOffers` (selecionados com valor informado ≥10), `reviewCandidates` (selecionados abaixo de 10), `radarSelected` (soma dos dois, no máximo cinco), `discountTiers` (contagens dos selecionados) e `shopeeRejections` (primeiro motivo de descarte, quando presente). Quando só há candidatos para revisão, o status é `review_candidates_found`. Não altera a seleção legada de catálogo público (mínimo 10), nem a cadência ou a recuperação de erro 10000.

O script `dedicated-radar-v4.sql` é somente para a tabela privada `kr_bot_drafts` no projeto Supabase dedicado `kr-achadinhos-bot`; não usar no banco FinanceKR ou no catálogo. Ele ajusta a restrição comercial de desconto para 0–100 e adiciona classificação gerada e `discount_review_only`. RLS, ausência de acesso anon/authenticated e RPC security invoker somente service_role permanecem obrigatórios. Execute exclusivamente após verificar o projeto e as permissões. Em instalação nova, `dedicated-storage.sql` já incorpora a estrutura. Se BOT_ENABLED for autorizado posteriormente no modo dedicado, os candidatos selecionados são gravados apenas como rascunhos privados existentes e podem ser revisados no Table Editor Supabase, nunca publicados automaticamente pelo modo dedicado; não use a classificação como prova de promoção e não importe rascunhos ao catálogo sem validação comercial. Nesta implantação, manter BOT_ENABLED=false e todas as flags de publicação false; só habilitar temporariamente BOT_VALIDATE_INTEGRATIONS para observar os resultados.

### Radar adaptativo v5 (atualização nº 12)

Em 29/12/2026 as duas primeiras validações do Radar V4 (16:37 e 17:07 BRT) receberam HTTP 200 com rejeição GraphQL 10000 mesmo após repetir a pesquisa. Os registros anteriores retornaram ofertas para `jogo de lençol` e `garrafa térmica`. Isso demonstra respostas intermitentes, não uma causa comprovada do erro nem disponibilidade futura.

A revisão `adaptive-radar-v5` conserva a rotação de seis pesquisas e a classificação V4. Somente na validação programada isolada, após HTTP 200 + rejeição GraphQL 10000, a segunda e última consulta usa uma categoria diferente: `jogo de lençol` (casa), ou `garrafa térmica` (cozinha) se a primeira era casa. O novo corpo é assinado com timestamp atual; conserva pausa de 1,5 s, page 1 e limite 12. Não repete erros de autenticação, autorização, limitação, rede, HTTP não 200 ou resposta inválida. Uma resposta válida vazia ou sem candidatos não dispara outra consulta. Não há alteração de cadência, ranking, critérios comerciais, banco, credenciais ou publicações; a descoberta ativa e a legada continuam com uma tentativa. Não há histórico persistente nem aprendizado automático; as preferências são fixas e os logs servem para diagnóstico manual.

O log `validation_only` passa a incluir `shopeeAttempts`, com até dois objetos contendo palavra-chave/categoria predefinidas, resultado, quantidade recebida ou motivo fixo e códigos HTTP/API seguros. Nunca inclui nomes de produtos, identificadores, URLs de afiliado, valores comerciais brutos, corpo de resposta, mensagens da API ou segredos. O diagnóstico final e os contadores comerciais V4 continuam válidos; a segunda consulta, se bem-sucedida, é a fonte dos contadores. As flags mantêm BOT_ENABLED=false, AUTO_PUBLISH_SITE=false, AUTO_PUBLISH_INSTAGRAM=false; após aprovar a implantação e conferir /health, habilite temporariamente só BOT_VALIDATE_INTEGRATIONS. Nenhum resultado real é garantido; se ambas as pesquisas continuarem rejeitadas, preserve as credenciais e solicite diagnóstico ao suporte oficial da Shopee. O código e os testes locais não estabelecem a escala comercial da taxa de desconto nem comprovam disponibilidade ou elegibilidade de comissão real.

### Radar Inteligente PRO V6 (atualização nº 13 — proposta)

A validação V5 de 30/12/2026 recebeu 12 ofertas (5 primeiras rejeições por faixa de preço, 7 por imagem), sem nenhuma normalizada. Esses números não provam quais formatos ou domínios foram retornados.

A V6 acrescenta `shopeeFieldDiagnostics` exclusivamente ao log da validação programada no banco dedicado e com o bot desligado. A contagem V5 de primeiro motivo (`shopeeRejections`) permanece: os novos histogramas examinam os dois campos independentemente, portanto uma mesma linha pode aparecer em ambos. `inspectedRows` + `skippedInvalidNodes` = `receivedOffers`; cada histograma soma `inspectedRows`.

- `images`: `missing`, `invalidType`, `malformedUrl`, `nonHttps`, `credentials`, `nonDefaultPort`, `unapprovedHost`, `approvedHost`. A última categoria significa apenas que a URL passou a regra existente (HTTPS, sem credenciais/porta não padrão, domínio susercontent.com ou subdomínio); não comprova que o arquivo exista ou que haja autorização para reutilizá-lo. Nenhum domínio novo foi aprovado, nenhuma imagem é baixada, nenhum redirecionamento é seguido.
- `prices`: `invalidPrice`, `singlePrice`, `ascendingRange`, `reversedRange`. `variantReviewCandidates` conta linhas com faixa crescente que passam os demais filtros de campos, antes de deduplicação/ranking. É somente um contador diagnóstico, não equivale a `reviewCandidates`, ofertas elegíveis, rascunhos ou vendas. Não se armazena a faixa nem se infere preço único, desconto real ou comissão por variante. Para selecionar uma variante, será necessário confirmar o preço e a oferta legítima no canal oficial.
- Os logs conservam apenas contadores e códigos fixos, sem URL, hostname recebido, ID, nome, preço ou segredos. Todas as faixas continuam rejeitadas na normalização e na fila privada. Nenhuma alteração de banco, domínio permitido, cadência, ranking, limite de cinco, ou flags. Nenhuma nova chamada externa: uma consulta Shopee, no máximo duas nas condições excepcionais já previstas pela V5, e RPC vazio durante diagnóstico.

Testes locais (Node 24): 57/57, incluindo classificação independente, URLs maliciosas, faixas, isolamento, ausência de chamadas extras e diagnóstico desativado. A alteração não comprova o retorno da API em produção. Após aprovação separada de implantação, conferir `/health` para a revisão `intelligent-radar-v6`; manter o bot e publicações desligados, executar uma validação controlada apenas mediante autorização e desligar a flag de diagnóstico imediatamente após o teste.

### KR Image Connect PRO V7 (atualização nº 14)

Validação real V6 de 30/12/2026: 12 produtos recebidos; 12 imagens com domínio não aprovado, 10 preços únicos e duas faixas crescentes; primeiro motivo de rejeição: 10 `invalidImage`, dois `priceRange`. O domínio real não consta do log. Exemplos públicos de integração (https://apify.com/viralanalyzer/shopee-affiliate-products e https://www.netify.ai/resources/hostnames/cf.shopee.com.br) indicam `cf.shopee.com.br/file/...` como candidato sob o domínio Shopee; não equivalem a uma lista oficial de CDN nem comprovam que ele é o host retornado nesta execução. A ajuda oficial (https://help.shopee.com.br/portal/10/article/171899-Como-baixar-imagens-de-produtos-para-divulga%C3%A7%C3%A3o) orienta conferir direitos de uso antes de divulgar imagens.

A revisão `image-connect-v7` aceita, somente no fluxo privado dedicado/validação, a URL canônica exata `https://cf.shopee.com.br/file/` seguida de chave ASCII alfanumérica, hífen ou sublinhado de 12–180 caracteres. Não admite subdomínios, porta explícita, credenciais, query, fragmento, escapes, outros caminhos ou host semelhante. Mantém a regra anterior `susercontent.com`, todos os filtros de preço único, desconto, comissão, validade, link, ranking e deduplicação. No catálogo legado e no publicador Instagram não há mudança de allowlist. URL original da API mantida intacta, sem download, proxy, redirecionamento ou chamadas adicionais. A compatibilidade é sintática: não confirma arquivo existente, direitos, preço histórico ou comissão atribuída. Nenhuma imagem é criada/substituída.

O histograma `shopeeFieldDiagnostics.images` mantém `approvedHost` para o domínio antigo e adiciona `approvedShopeeCdn` para o candidato exato aprovado pela regra, `rejectedShopeeCdnPath` para o mesmo host com formato não conforme. Os outros códigos continuam válidos. A soma inclui todos os campos; nenhum URL/hostname bruto, nome, ID, preço ou segredo é registrado. Se o domínio real for outro, mantém o bloqueio; nenhuma expansão automática.

Para futura fila de revisão, executar `dedicated-image-v7.sql` somente no projeto dedicado após conferir a restrição atual, banco privado, RLS e privilégios. A mudança atômica substitui apenas a restrição da coluna `image_url` pela união do padrão anterior com o padrão exato novo. Não altera linhas, RPC, permissões ou qualquer outro banco. `dedicated-storage.sql` atualizado para novas instalações. Testes locais Node 24: 61/61 com simulações, inclusive fluxo privado, bloqueio legado, variante fora da fila, ausência de chamadas extra, URL maliciosa, preço e comissão preservados. Manter bot e autopublicações desativados; após confirmar implantação, validar uma execução real e desligar novamente o diagnóstico. Não creditar vendas ou divulgar ofertas sem conferência e aprovação expressa.
