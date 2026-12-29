-- Somente projeto dedicado kr-achadinhos-bot. Nunca aplicar ao catálogo ou FinanceKR.
-- Não toca outras tabelas nem modifica permissões, função RPC ou produtos existentes.
begin;
do $$
begin
  if not exists (
    select 1 from pg_class c join pg_namespace n on c.relnamespace=n.oid
    where n.nspname='public' and c.relname='kr_bot_drafts' and c.relrowsecurity
  ) then raise exception 'Tabela privada esperada ou RLS ausente'; end if;
  if has_table_privilege('anon','public.kr_bot_drafts','SELECT,INSERT,UPDATE,DELETE')
      or has_table_privilege('authenticated','public.kr_bot_drafts','SELECT,INSERT,UPDATE,DELETE')
      or has_function_privilege('anon','public.kr_bot_stage_shopee(jsonb)','EXECUTE')
      or has_function_privilege('authenticated','public.kr_bot_stage_shopee(jsonb)','EXECUTE')
      or not has_function_privilege('service_role','public.kr_bot_stage_shopee(jsonb)','EXECUTE')
      or (select prosecdef from pg_proc where oid='public.kr_bot_stage_shopee(jsonb)'::regprocedure)
  then raise exception 'Permissões inesperadas na fila privada'; end if;
  if not exists (
    select 1 from pg_constraint
    where conrelid='public.kr_bot_drafts'::regclass and conname='kr_bot_drafts_discount_check'
      and pg_get_constraintdef(oid)='CHECK (((discount >= (10)::numeric) AND (discount <= (100)::numeric)))'
  ) then raise exception 'Restrição de desconto anterior inesperada'; end if;
end $$;

alter table public.kr_bot_drafts
  drop constraint kr_bot_drafts_discount_check,
  add constraint kr_bot_drafts_discount_check check (discount between 0 and 100),
  add column radar_class text generated always as (
    case when discount >= 30 then 'superOffer' when discount >= 10 then 'priorityOffer'
         when discount >= 5 then 'reviewPick' else 'reviewOnly' end
  ) stored,
  add column discount_review_only boolean generated always as (discount < 10) stored;
commit;
