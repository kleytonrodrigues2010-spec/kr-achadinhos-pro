BEGIN;
-- KR Achadinhos: compatibilidade do catálogo e comissões.
-- Aplicar somente com autorização/backup no catálogo correto. Não instala Bridge.
-- Nenhum UPDATE/INSERT/DELETE de dados; aliases permanecem nas linhas existentes.
ALTER TABLE public.products
  DROP CONSTRAINT products_platform_check,
  ADD CONSTRAINT products_platform_check CHECK (platform IN ('mercadolivre','mercado-livre','shopee','amazon','tiktok-shop')),
  ALTER COLUMN affiliate_url DROP NOT NULL,
  ADD CONSTRAINT products_published_link_check CHECK (NOT published OR (affiliate_url IS NOT NULL AND length(btrim(affiliate_url))>0));

ALTER TABLE public.commissions
  DROP CONSTRAINT commissions_platform_check,
  ADD CONSTRAINT commissions_platform_check CHECK (platform IN ('mercadolivre','mercado-livre','shopee','amazon','tiktok-shop')),
  DROP CONSTRAINT commissions_status_check,
  ADD CONSTRAINT commissions_status_check CHECK (status IN ('pendente','confirmada','aprovada','paga','cancelada')),
  ADD COLUMN notes text NOT NULL DEFAULT '';
COMMIT;
