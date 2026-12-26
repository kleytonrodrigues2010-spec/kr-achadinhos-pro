# Ativação controlada — KR Achadinhos PRO

A consolidação do Growth Studio e Bridge é um ambiente de revisão. O banco real, os produtos e o site permanecem intactos.

## Porta 1 — prontidão (somente leitura)
- Executar docs/bridge/preflight.sql no projeto correto do catálogo, nunca no projeto dedicado ao bot.
- Confirmar RLS, políticas, permissões de Data API, existência da fila e RPC, ausência de links duplicados e recuperação/backup. O preflight retorna apenas diagnóstico e contagens; não executa DDL nem DML.
- O catálogo possui alguns valores legados. O frontend normaliza aliases conhecidos (mercadolivre → mercado-livre; eletronicos → tecnologia); não altera as linhas do banco. Registros de outras plataformas, classificações desconhecidas ou informações inválidas são preservados, mas aparecem no diagnóstico administrativo como incompatíveis com o piloto.
- Os registros com status de rascunho não são considerados mercadoria aprovada para publicação.

## Porta 2 — aprovação específica do proprietário, antes de alterar banco
- Rever as permissões existentes de products, admin_users e commissions e o SQL de instalação da Bridge. RLS não substitui os GRANTs da Data API. Antes de ampliar privilégios, validar as políticas e testes com visitante, usuário não-admin e administrador. A instalação proposta da Bridge libera SELECT/INSERT de products sob as políticas auditadas; não resolve por si todo o painel de administração, login por admin_users ou comissões. Essas permissões exigem uma revisão separada.
- Fazer backup de schema, políticas e produtos por método autorizado; não commitar exportações privadas.
- A concessão de leitura a anon sob RLS torna os produtos já publicados acessíveis via Data API; não marca rascunhos como publicados.
- Somente após aprovação e backup, considerar executar docs/bridge/install.sql. Nunca executar no banco do bot.
- Rodar preflight depois; conferir RLS e testar acessos sem publicar nada. Não usar dados fictícios no catálogo real.
- Se algo falhar, parar, manter a configuração Bridge desligada e revisar o rollback. Não apagar produtos para resolver duplicatas.

## Porta 3 — implantação separada
- A Bridge permanece em demonstração enquanto a flag de build VITE_KR_BRIDGE_ENABLED não for explicitamente habilitada sob aprovação após os testes reais.
- O modo padrão do site mantém a reserva de catálogo existente. O modo opt-in VITE_KR_CATALOG_MODE=remote deixa apenas o catálogo remoto publicado compatível e não apresenta a reserva se a API falhar; isso pode reduzir bastante a vitrine enquanto os produtos da reserva não estiverem revisados no banco. Não habilitar sem reconciliação e aprovação.
- Confirmar login real e navegação administrativa; testar visitante sem login. Não mesclar ou implantar sem autorização para esse passo.

## Porta 4 — primeira campanha orgânica
- Escolher produto real comum, reconferir preço final/variante, estoque, link oficial de afiliado, comissão, direitos do material e canal no painel do operador.
- Usar Growth Studio para criar e revisar roteiro, legenda, arte e CTA; exportar JSON, texto ou copiar legenda revisada.
- Revisar imediatamente antes da postagem. Para TikTok Shop e Shopee Video, vincular o produto nativo; não criar redirecionamentos proibidos. Identificar publicidade.
- Publicar manualmente somente depois de aprovação, sem cliques artificiais. Registrar resultados atribuídos nos painéis oficiais e comissões recebidas separadamente.

Não há autorização implícita de publicação dos rascunhos, compras, gastos, scraping ou conexão automática de redes.
