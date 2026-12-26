# KR Growth Studio — Operação Foguete (piloto local)

Módulo complementar independente para Shopee, Mercado Livre e TikTok Shop. Não substitui o site, a Bridge PRO ou o Worker já existentes. Não requer API, chave, instalação de pacotes ou assinatura de serviço. **Não acessa redes, não publica, não segue usuários e não gera cliques.** Os agentes são rotinas de regras e modelos de texto, não modelos de IA autônomos nem contas sociais conectadas.

## Iniciar

- Baixe `studio.html` e abra o arquivo em um navegador moderno. O painel funciona localmente e não envia seus dados. Use a aba de entrada para cadastrar ofertas conferidas ou editar/importar um JSON; exporte a análise e os rascunhos antes de fechar (sem persistência automática).
- Alternativa para quem usa Node 22+: `node growth-studio/cli.mjs growth-studio/exemplo.json`. Substitua o JSON vazio por dados reais verificados; redirecione a saída para um arquivo local se desejar.
- Reconstruir o painel: `node growth-studio/build.mjs`. Testes: `node --test growth-studio/core.test.mjs growth-studio/ui.test.mjs growth-studio/browser.test.mjs`. O último é opcional e só executa se o Playwright e seu Chromium já estiverem instalados.

## Seis agentes (um pipeline, nenhum serviço pago)

1. **Radar/Auditor**: valida formato do link HTTPS e domínio, elegibilidade e verificação manual do preço, variante, disponibilidade, autorização de canal e mídia, bloqueia duplicatas e ofertas com conferência superior a 24h. Para TikTok, checa também validade de link seguindo o padrão de 100 dias do projeto. Não verifica o destino de rede nem autentica que um link é comissionável: esses são fatos confirmados no painel pelo titular. O piloto exclui produtos sensíveis, demonstrações e categorias não selecionadas; o filtro de palavras não substitui classificação humana.
2. **Hook Lab**: três variações de gancho (pergunta, contexto de uso e checklist); roteiros curtos com cenas e CTA específico por canal. Não finge ter usado produto. Para Instagram gera Reels, quatro Stories, seis slides de carrossel e prompt de criativo 4:5.
3. **Vitrine/Conversão**: texto de lista Mercado Livre, artigo do site e vídeos nativos TikTok/Shopee. O link original permanece intacto; vídeo comprável tem CTA nativa sem link externo. Material próprio ou autorizado; direitos, publicidade e produto nativo confirmados no final.
4. **Calendário**: sete dias alternando os três programas; se não houver oferta apta, propõe conteúdo educacional sem preço ou link. Revalidar todas as ofertas no dia de publicar.
5. **Review Gate**: seis confirmações explícitas antes de considerar o material pronto para publicação **manual**. Mesmo após aprovação, o painel nunca publica. O resultado da aprovação expira com a conferência da oferta.
6. **Analytics/Finance**: métricas próprias, comparação por formato/canal/gancho; CTR e taxa de pedidos somente com janela comparável e pedidos atribuídos confirmados. Valores ausentes não viram zero; duplicatas são recusadas. Separa comissões pendentes, aprovadas, pagas e canceladas; apenas a paga é dinheiro informado como recebido. Limiares de 100 de alcance e 30 cliques são heurísticas iniciais, não metas oficiais.

## Painel — etapa 2 (26/12/2026)

- Formulários manuais para leitura de métricas por conteúdo e atualização do estado de comissão. O mesmo identificador por canal/plataforma atualiza o registro; não gera dupla contagem. Diagnóstico por conteúdo e cartões de valores separados, sem exigir JSON.
- Oferta, revisão, cópia e exportação revalidam validade no momento da ação; o checklist vence no primeiro limite entre conferência de 24h e vencimento conhecido do link.
- Laboratório de referências com atalhos para as fontes oficiais, acessadas apenas quando clicadas pelo operador.
- Testes: 15 de núcleo e 8 de interação do JavaScript efetivamente embutido no HTML, via adaptador DOM mínimo (não é navegador real); total 23 aprovados. Teste real Chromium preparado para larguras de 1280, 390 e 320px, porém não executado neste ambiente porque falta o binário do navegador. Renderização visual e integração com a Bridge/site ainda pendentes.
- Não há persistência automática. Exporte a entrada JSON antes de fechar e importe-a na próxima sessão. Nenhuma fonte externa é consultada pelo painel sem ação do operador.

## Dados de entrada (JSON)

`offers` é uma lista de até 100 ofertas. Os campos abaixo são preenchidos a partir do painel oficial e revisão do titular. NUNCA inserir token, senha, CPF, dados de clientes ou informação privada. O repositório é público, portanto não subir exportações com dados de conta.

- `id` e `name`: identificador único e nome real; `platform`: `shopee`, `mercado-livre`, `tiktok-shop`; `category`: `casa`, `cozinha`, `tecnologia`, `automotivo`, `ferramentas`, `moda`, `organizacao`, `papelaria`, `pet`, `academia`.
- `affiliateUrl`: URL oficial original, sem editar, `priceCents`: inteiro positivo; `previousPriceCents` (opcional) exige `discountVerified: true` e preço anterior maior. `verifiedAt`: horário ISO com fuso após conferência real; `evidence`: referência curta do painel/captura, sem segredo.
- `affiliateConfirmed`, `eligible`, `available`, `contentRights`, `factsVerified`: todos precisam ser explicitamente `true`. `isDemo` e `sensitive`: explicitamente `false`. `feature`, `useCase`, `caution`: fatos e ressalvas conferidos. `hasProduct`: `true` apenas se possui/acessa o item real para filmagem.
- `channels`: um ou mais de `instagram`, `site`, `tiktok-native`, `shopee-native`, `mercado-lista`; seus canais precisam estar aprovados. Canal nativo deve corresponder à plataforma e requer `nativeProductConfirmed: true`. `linkCreatedAt`: ISO obrigatório para TikTok; `linkExpiresAt`: opcional, se informado deve ser vigente.
- `metrics`: até 500 registros (um por canal e post): `id`, `channel`, `format` (`reel`, `stories`, `carrossel`, `video-compravel`, `lista`, `site`), `variant` (`A`, `B`, `C`, `other`), `source`, `measuredAt` ISO. `reach`, `views`, `shares`, `saves`, `clicks`, `orders` inteiros ou `null` quando não disponíveis. `salesAttributionConfirmed: true` se incluir pedidos; `sameWindowConfirmed: true` somente para dados comparáveis (mesma publicação, período, fontes e atribuição). Não some alcances de canais diferentes como pessoas únicas. Não declarar causalidade nem usar cliques artificiais.
- `commissions`: até 1000 registros, um estado atual por `platform`/`id`: `platform`, `id`, `status` (`pendente`, `aprovada`, `paga`, `cancelada`), `amountCents`, `source` (painel oficial). Não repetir o lançamento quando muda de estado.

## Rotina de conteúdo — primeiro ciclo de sete dias

- Dia 1 (Shopee): casa prática; Reel original “Olha este detalhe antes de comprar”, Stories com especificação e preço verificado, carrossel de três critérios de escolha.
- Dia 2 (Mercado Livre): moto/trabalho; lista oficial de itens, guia de compatibilidade, Stories com adesivo de link quando autorizado.
- Dia 3 (TikTok Shop): produto demonstrável, gancho de 2 segundos, close original e CTA nativo. Verificar limite de vídeos da conta antes de publicar.
- Dia 4 (Shopee): organização; comparar uso e preço final; teste de gancho, sem reaproveitar material de terceiros.
- Dia 5 (Mercado Livre): tecnologia/volta às aulas; lista, carrossel e vídeo educativo.
- Dia 6 (TikTok Shop): novo roteiro original respondendo dúvida real; considerar live apenas se habilitada, com produto e interação.
- Dia 7: revisão de resultados; analisar cliques, pedidos e comissões realmente pagas. Separar conteúdo que trouxe atenção de conteúdo que trouxe compras. Não reexecutar campanha com preço antigo.

## Referências verificadas em dezembro de 2026

- [Meta Blueprint: estrutura criativa de Reels](https://www.facebook.com/business/learn/lessons/create-fb-ig-reels): captar, sustentar e recompensar atenção; gancho inicial, formato vertical e áreas seguras. O material é de boas práticas criativas, não prova de alcance orgânico garantido.
- [TikTok Shop: casos de sucesso em seleção de produtos](https://seller-br.tiktok.com/university/essay?knowledge_id=2425527655778049): perfumes, moda e utilidades com narrativa e demonstração; adaptar a técnica, não replicar conteúdo alheio.
- [TikTok Shop: práticas de conteúdo promocional](https://seller-br.tiktok.com/university/essay?knowledge_id=7272996599957264) e [conteúdo original](https://seller-br.tiktok.com/university/essay?knowledge_id=2115761707861776): produto correto, novas perspectivas e roteiros próprios.
- [TikTok Shop: Centro de Inspiração](https://seller-br.tiktok.com/university/essay?knowledge_id=167167803197200): estudar vídeos e categorias dentro da ferramenta oficial; não automatizar coleta não autorizada.
- [TikTok Shop: regras básicas](https://seller-br.tiktok.com/university/essay?knowledge_id=2926485741143809) e [limites para conta piloto](https://seller-br.tiktok.com/university/essay?knowledge_id=2918995033900817): vinculação nativa, demonstração real e verificar restrições da conta.
- [Shopee: dicas de produção de conteúdo](https://help.shopee.com.br/portal/10/article/124097-Dicas-de-produ%C3%A7%C3%A3o-de-conte%C3%BAdo) e [termos de afiliados](https://help.shopee.com.br/portal/10/article/124094-Programa%20de%20Afiliados%20da%20Shopee%20-%20Termos%20e%20Condi%C3%A7%C3%B5es): usar mídias autorizadas, identificar publicidade e não manipular tráfego ou URLs.
- [Mercado Livre: recomendações de produtos](https://www.mercadolivre.com.br/l/recomendacoes-de-produtos): interesse, preço, demanda, reputação. Consultar termos e canais autorizados na conta; não automatizar a coleta.
- [CONAR: guia atualizado de publicidade por influenciadores](https://www.conar.org.br/noticias/guia-de-marketing-e-publicidade-por-influenciadores-digitais): transparência, alegações genuínas, IA e produtos restritos.

## Integração com site e Bridge — etapa 3 (26/12/2026)

- No painel autenticado do site, abra **Painel → KR Growth Studio**, selecione até 100 produtos comuns e exporte `KR-growth-site.json`. O botão abre o Studio vazio (arquivo estático local ao navegador). Nenhuma credencial acompanha o arquivo.
- Na PR separada do Bridge, selecione candidatos reais/revisados e use **Exportar para Growth Studio**. A demonstração não exporta. O arquivo `KR-growth-bridge.json` utiliza o mesmo contrato `kr-growth-handoff/v1`. Não confundir com a publicação do catálogo.
- No Studio, abra **Entrada do site e Bridge PRO**, escolha o JSON ou cole o conteúdo, selecione um candidato e carregue no cadastro. Faça a conferência oficial de preço/variante/disponibilidade/eligibilidade/direitos/canais. O formulário reinicia confirmações e data da conferência; nenhuma autorização é herdada. Os campos de nome, categoria, plataforma, preço cadastrado, link original e datas do link são somente sugestões de preenchimento.
- Exportações não contêm tokens, senhas, notas, dados pessoais ou imagens. O filtro restritivo impede categorias não selecionadas e termos comuns de itens sensíveis; o operador precisa confirmar a classificação. O fluxo é manual, sem requisições de rede no Studio ou alterações da vitrine, e funciona offline após baixar o arquivo.
- A versão consolidada do Bridge foi trazida seletivamente para esta branch de revisão; não mesclar a PR antiga por cima deste trabalho. Não aplicar SQL automaticamente. O build estático inclui o HTML vazio e a Bridge em modo demonstração por padrão, nunca arquivos exportados.
- Em Operação Primeira Venda, o Studio propõe um candidato apto por plataforma conforme disponibilidade de gravação real e canais confirmados, não previsão de conversão. Após revisão de seis pontos, o botão **Baixar kit de campanha revisado** gera um JSON com roteiro, legenda, arte, instruções por canal, plano de teste orgânico e validade. Revalidação ao exportar; sem publicação ou agendamento.

## Integração futura, mediante aprovação

O módulo importa exportações versionadas da Bridge PRO e do painel do site; não importa automaticamente o banco. Não pressupõe acesso a APIs Shopee, Mercado Livre, TikTok ou Meta. Não modificar links, não usar cookies de atribuição, scraping, follow/unfollow, mensagens em massa, curtidas artificiais, compras próprias, reviews falsos, ou publicação automática. O Worker existente mantém suas próprias flags desligadas. Nenhum deploy, alteração de banco, merge nem postagem real acompanha este módulo. Não há promessa de vendas ou monetização de visualizações.


## Etapa 5 — primeira campanha e prontidão
O kit revisado também pode ser baixado em TXT legível ou ter somente a legenda copiada. As três ações revalidam a oferta e o checklist. O TXT separa claramente legenda, URL autorizada, roteiro, Stories, carrossel, arte e instruções internas; não é uma publicação. Consulte `docs/bridge/ATIVACAO-REAL.md` e o preflight somente leitura para as etapas de aprovação, backup e testes antes de habilitar o catálogo e a Bridge real. A compatibilidade de aliases do catálogo não modifica registros. Modo remoto autoritativo permanece opt-in.
