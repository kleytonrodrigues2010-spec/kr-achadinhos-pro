# Compatibilidade de produtos e comissões — KR Achadinhos PRO

- Shopee, Mercado Livre, TikTok Shop e Amazon no cadastro, catálogo, filtro, distintivo e central de comissões. Radar curado, Growth Studio e Bridge conservam o piloto de três plataformas.
- Leitura converte mercadolivre → mercado-livre, eletronicos → tecnologia, esportes → academia e confirmada → aprovada. Não reescreve linhas. Cadastro novo usa a nomenclatura canônica.
- `compatibility.sql` é a alteração estrutural revisada para o catálogo real: amplia os CHECKs de plataforma e status, inclui notes com padrão vazio, permite rascunho sem link e impede publicado sem link. Nenhuma política ou permissão é alterada; a fila Bridge não é criada.
- O painel verifica a allowlist via RLS e não autoriza por metadados do usuário. Liga comissão somente ao produto da mesma plataforma. Falha explicitamente em registro desconhecido.
- Testes de valores e vendas são fixtures de CI, não dados reais. Todas as comissões no painel devem ser lançadas manualmente com base no relatório oficial. URL/host reconhecido não prova validade do link, atribuição, estoque ou preço atual.
- O instalador Bridge permanece separado, preparado para as políticas privadas. Não executar, habilitar ou implantar sem nova autorização.
- Banco descartável: `bridge-tests/db-fixture.sql` + `docs/catalog/compatibility.sql` + `bridge-tests/catalog-finance-test.sql`. Nunca executar fixtures em produção.
- Antes de implantação: validar real login/HTTP, fotografias e links cadastrados (incluindo Amazon), autorização do programa/declarações obrigatórias, reconciliação da reserva de catálogo e aprovação humana.
