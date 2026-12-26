-- REVISAO: executar somente após aprovação e backup, no projeto do catálogo
-- olmgjuwhoofxvyypnmnp, nunca no banco dedicado do bot.
begin;
-- Pré-requisito: segurança e compatibilidade do catálogo já revisadas.
-- A instalação não altera grants, RLS ou constraints do catálogo.
DO $$
BEGIN
 IF to_regprocedure('kr_private.is_admin()') IS NULL
 OR NOT EXISTS (SELECT 1 FROM pg_class WHERE oid='public.products'::regclass AND relrowsecurity)
 OR NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='products' AND policyname='products_admin_all' AND cmd='ALL' AND qual='( SELECT kr_private.is_admin() AS is_admin)' AND with_check='( SELECT kr_private.is_admin() AS is_admin)' AND roles=ARRAY['authenticated']::name[])
 OR NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='products' AND policyname='products_public_read' AND cmd='SELECT' AND qual='(published = true)' AND roles=ARRAY['public']::name[])
 OR (SELECT count(*) FROM pg_policies WHERE schemaname='public' AND tablename='products')<>2
 OR NOT has_table_privilege('anon','public.products','SELECT')
 OR NOT has_table_privilege('authenticated','public.products','INSERT')
 OR NOT has_table_privilege('authenticated','public.products','SELECT')
 OR has_table_privilege('anon','public.products','INSERT')
 OR has_table_privilege('authenticated','public.products','TRUNCATE')
 OR NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='public.products'::regclass AND conname='products_platform_check' AND pg_get_constraintdef(oid) LIKE '%''mercado-livre''%')
 THEN RAISE EXCEPTION 'Pré-requisitos de segurança/compatibilidade divergentes; interromper e revisar';
 END IF;
END $$;
-- Falha de forma segura se já houver links duplicados: revisar, nunca apagar.
create unique index kr_bridge_product_url_unique on public.products(affiliate_url) where affiliate_url is not null;
create table public.kr_bridge_queue (
 id uuid primary key default gen_random_uuid(), affiliate_url text unique not null check(length(affiliate_url)<=1000),
 platform text not null check(platform in ('shopee','mercado-livre','tiktok-shop')),
 name text not null default '', price_cents int, category text not null default '', link_date date,
 image_url text, confirmed boolean not null default false,
 status text not null default 'pending' check(status in ('pending','published','duplicate')),
 created_at timestamptz not null default now(), published_at timestamptz,
 product_id text, created_by uuid not null default auth.uid()
);
alter table public.kr_bridge_queue enable row level security;
revoke all on public.kr_bridge_queue from public, anon, authenticated;
grant select, insert, update on public.kr_bridge_queue to authenticated;
create policy bridge_admin_read on public.kr_bridge_queue for select to authenticated
 using ((select auth.uid()) is not null and (select kr_private.is_admin()) and created_by=(select auth.uid()));
create policy bridge_admin_insert on public.kr_bridge_queue for insert to authenticated
 with check ((select auth.uid()) is not null and (select kr_private.is_admin()) and created_by=(select auth.uid()) and status='pending' and published_at is null and product_id is null);
-- RPC invoker uses the same RLS; only approved administrators can publish.
create policy bridge_admin_update on public.kr_bridge_queue for update to authenticated
 using ((select auth.uid()) is not null and (select kr_private.is_admin()) and created_by=(select auth.uid()) and status='pending')
 with check ((select auth.uid()) is not null and (select kr_private.is_admin()) and created_by=(select auth.uid()));
create function public.kr_bridge_publish(p_ids uuid[])
 returns table(queue_id uuid, outcome text) language plpgsql security invoker set search_path='' as $$
 declare r public.kr_bridge_queue%rowtype; pid text; exp timestamptz; pat text;
 begin
 if auth.uid() is null or not kr_private.is_admin() then raise exception 'Acesso negado'; end if;
 if coalesce(cardinality(p_ids),0) not between 1 and 100 then raise exception 'Lote inválido'; end if;
 for r in select * from public.kr_bridge_queue q where q.id=any(p_ids) and q.status='pending' order by q.id for update
 loop
   pat := case r.platform
    when 'shopee' then '^https://([a-zA-Z0-9-]+\.)*(shopee\.com\.br|shope\.ee)/[^[:space:]]+$'
    when 'mercado-livre' then '^https://([a-zA-Z0-9-]+\.)*(mercadolivre\.com(\.br)?|meli\.la)/[^[:space:]]+$'
    when 'tiktok-shop' then '^https://([a-zA-Z0-9-]+\.)*(tiktok\.com|tiktokshop\.com)/[^[:space:]]+$' end;
   exp := case when r.platform='tiktok-shop' then (r.link_date::timestamp at time zone 'America/Sao_Paulo') + interval '100 days' end;
   if not r.confirmed or position(chr(92) in r.affiliate_url)>0 or r.affiliate_url !~* pat or length(trim(r.name)) not between 3 and 160
      or r.price_cents is null or r.price_cents not between 1 and 100000000
      or r.category not in ('tecnologia','casa','cozinha','beleza','moda','academia','ferramentas','automotivo','papelaria','pet','kids','brinquedos','games','jogos','flores')
      or r.link_date is null or r.link_date > (now() at time zone 'America/Sao_Paulo')::date
      or (exp is not null and exp<=now()) or (r.image_url is not null and r.image_url !~* '^https://(([a-zA-Z0-9-]+\.)*(susercontent\.com|mlstatic\.com|ibyteimg\.com|tiktokcdn\.com|tiktokcdn-us\.com)/|olmgjuwhoofxvyypnmnp\.supabase\.co/storage/v1/object/public/product-images/)[^[:space:]]+$')
   then queue_id:=r.id; outcome:='invalid'; return next; continue; end if;
   pid:='bridge-'||r.id::text;
   insert into public.products(id,name,category,platform,price_cents,description,image_url,affiliate_url,affiliate_link_created_at,affiliate_link_expires_at,published)
    values(pid,trim(r.name),r.category,r.platform,r.price_cents,'',r.image_url,r.affiliate_url,r.link_date::timestamp at time zone 'America/Sao_Paulo',exp,true)
    on conflict do nothing;
   if found then
     update public.kr_bridge_queue set status='published', product_id=pid,published_at=now() where id=r.id;
     outcome:='published';
   else
     update public.kr_bridge_queue set status='duplicate' where id=r.id;
     outcome:='duplicate';
   end if;
   queue_id:=r.id; return next;
 end loop;
 end $$;
revoke execute on function public.kr_bridge_publish(uuid[]) from public,anon;
grant execute on function public.kr_bridge_publish(uuid[]) to authenticated;
commit;
