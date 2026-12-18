# KR Achadinhos BOT PRO

Worker �nico para a descoberta de ofertas, atualiza��o do cat�logo Supabase e publica��o no Instagram. O projeto utiliza as APIs autorizadas pelas plataformas e pode operar nos limites do plano gratuito da Cloudflare e do Supabase. Nenhuma assinatura paga � necess�ria para executar os testes locais.

## Estado das integra��es

| Plataforma | Comportamento |
| --- | --- |
| Shopee | Consulta GraphQL `productOfferV2`, usando `offerLink` devolvido pela conta de afiliado. Acesso e campos precisam ser confirmados na documenta��o logada. |
| Mercado Livre | Cadastro pelo radar existente. A documenta��o oficial de 14/12/2026 informa que a API de afiliados est� indispon�vel. |
| TikTok Shop | Cadastro pelo radar existente at� obten��o do acesso de criador e confirma��o dos endpoints/escopos dispon�veis no Brasil. |
| Instagram | Publica a foto JPEG oficial de produtos recentes j� publicados no cat�logo, com legenda e aviso de afiliado. A gera��o de artes com a marca e os relat�rios financeiros das lojas s�o etapas futuras. |

As chamadas reais dependem das respectivas credenciais. A publica��o est� pausada por padr�o e os testes usam respostas simuladas. O cat�logo continua podendo receber produtos cadastrados manualmente nas tr�s lojas; n�o h� scraping.

## Ativa��o no Cloudflare Workers

1. No Supabase do site, execute a migra��o `supabase/migrations/20261218000000_achadinhos_bot.sql` depois da migra��o inicial. A migra��o cria a fila e registra a validade das ofertas autom�ticas.
2. No Cloudflare Workers & Pages, crie um Worker conectado a este reposit�rio. Use o diret�rio raiz `bot` e o comando de deploy `npx --yes wrangler deploy`. Mantenha o projeto no plano Free. O arquivo `wrangler.jsonc` agenda o worker duas vezes por hora, no minuto 7 e 37.
3. Configure as vari�veis e segredos abaixo em Settings > Variables and Secrets do Worker. Nunca coloque a chave privada ou os tokens em arquivos, em vari�veis VITE, no GitHub ou em conversas.

| Nome | Origem |
| --- | --- |
| `SUPABASE_URL` | URL HTTPS do projeto Supabase usado pelo cat�logo |
| `SUPABASE_SERVICE_ROLE_KEY` (secret) | Chave JWT legada `service_role` do mesmo projeto, exclusiva do servidor |
| `SHOPEE_APP_ID` | [Portal Open API](https://affiliate.shopee.com.br/open_api) |
| `SHOPEE_APP_SECRET` (secret) | Mesmo portal, ap�s autoriza��o |
| `INSTAGRAM_USER_ID` | ID da conta profissional @krachadinhospro obtido no fluxo Instagram Login |
| `INSTAGRAM_ACCESS_TOKEN` (secret) | Token do Instagram Login com `instagram_business_basic` e `instagram_business_content_publishing`, obtido no [Meta for Developers](https://developers.facebook.com/) |

4. Confira `/health` no endere�o `workers.dev` do Worker. Esse endpoint mostra somente a configura��o, n�o demonstra que os tokens s�o v�lidos. Verifique os logs de uma execu��o agendada antes de liberar o envio autom�tico.
5. Habilite `BOT_ENABLED` para realizar consultas e salvar rascunhos. Os demais controles permanecem `false` durante essa valida��o. Os rascunhos aparecem em Produtos e links na �rea administrativa do site.
6. Confirme o link de afiliado, o pre�o e a imagem retornados na consulta real. Habilite `AUTO_PUBLISH_SITE` para publicar novas ofertas automaticamente. Se desejar publicar as importadas em modo rascunho, aprove-as no painel.
7. Confirme o perfil, acesso, foto JPEG e link para o cat�logo na bio do Instagram. Habilite `AUTO_PUBLISH_INSTAGRAM` para processar a fila (at� tr�s novas reservas por 24 horas por padr�o). A publica��o � conclu�da depois que a API confirma que a m�dia est� pronta. Renove os tokens quando necess�rio. Uma falha de confirma��o coloca o item em revis�o; consulte `kr_bot_instagram_posts` no Supabase.

Os controles est�o em `wrangler.jsonc` e podem ser ajustados antes do deploy. Para pausar a automa��o, coloque `BOT_ENABLED` em `false` e fa�a novo deploy. N�o instale a chave de servidor no site p�blico.

## Como funciona

- Alterna termos do radar a cada execu��o e importa at� cinco produtos por consulta. Exige desconto informado de pelo menos 10%, comiss�o positiva, pre�o �nico, imagem oficial e link de afiliado. N�o inventa valores nem transforma links comuns em links comissionados.
- Usa identificadores est�veis de loja e produto, evita duplica��o de link id�ntico e renova o pre�o e a validade. A oferta fica oculta ao p�blico ap�s o fim da promo��o ou 12 horas sem nova confirma��o, mesmo quando o worker falha. O cadastro manual permanece protegido.
- A fila do Instagram seleciona ofertas publicadas e atualizadas nas �ltimas 24 horas, incluindo produtos de qualquer uma das tr�s lojas. Usa a foto oficial se ela for JPEG, a legenda informa a possibilidade de comiss�o e encaminha ao site pelo link da bio. Publica��es incertas n�o s�o reenviadas automaticamente.
- O endpoint p�blico `/health` n�o exp�e tokens e n�o dispara publica��o. As tarefas ocorrem exclusivamente pelo agendamento do Worker.

## Valida��o local

Na raiz do reposit�rio, execute `node --test bot/worker.test.mjs`. Para iniciar o worker localmente com Wrangler em `bot`, use `npx wrangler dev --test-scheduled`. As APIs reais e a migra��o precisam de uma valida��o no ambiente autorizado. Para a primeira execu��o, mantenha os dois controles de publica��o autom�tica em `false`.

Refer�ncias: [Open API Shopee](https://affiliate.shopee.com.br/open_api), [API TikTok Shop Criadores](https://partner.tiktokshop.com/docv2/page/678e3a362dccb8030ea6f98c), [Mercado Livre DevCenter](https://developers.mercadolivre.com.br/crie-uma-aplicacao-no-mercado-livre), [Instagram API](https://developers.facebook.com/docs/instagram-platform/), [pre�os Cloudflare](https://developers.cloudflare.com/workers/platform/pricing/).
