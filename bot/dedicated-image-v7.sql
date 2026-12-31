-- Exclusivo do banco privado kr-achadinhos-bot (askkhthpplwfzvmmsztj).
-- Não aplicar ao catálogo, FinanceKR, nem alterar permissões ou RLS.
-- Execute mantendo BOT_ENABLED=false e publicações desligadas.
-- Preserva o domínio anterior, adiciona somente o host exato e chave de arquivo.
-- Não altera registros, RPC, links de afiliado, preços ou restrições comerciais.
alter table public.kr_bot_drafts
  drop constraint kr_bot_drafts_image_url_check,
  add constraint kr_bot_drafts_image_url_check check (
    image_url ~ '^https://([a-zA-Z0-9-]+\.)*susercontent\.com/'
    or image_url ~ '^https://cf\.shopee\.com\.br/file/[A-Za-z0-9_-]{12,180}$'
  );
