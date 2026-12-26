-- KR: diagnóstico somente leitura para revisão da ativação.
-- Execute no catálogo correto, com um operador autorizado; não concede acesso,
-- não cria tabelas, não altera produtos e não revela links ou chaves.
begin read only;
with expected(name) as (
 values ('products'),('admin_users'),('commissions'),('kr_bridge_queue')
), relations as (
 select e.name,c.oid,c.relrowsecurity
 from expected e
 left join pg_namespace n on n.nspname='public'
 left join pg_class c on c.relnamespace=n.oid and c.relname=e.name and c.relkind in ('r','p')
)
select name,oid is not null as exists_in_catalog,
 coalesce(relrowsecurity,false) as rls_enabled,
 coalesce(has_table_privilege('anon',oid,'select'),false) as anon_read,
 coalesce(has_table_privilege('authenticated',oid,'select'),false) as auth_read,
 coalesce(has_table_privilege('authenticated',oid,'insert'),false) as auth_insert,
 coalesce(has_table_privilege('authenticated',oid,'update'),false) as auth_update
from relations order by name;
select policyname,cmd,roles
from pg_policies
where schemaname='public' and tablename='products'
order by policyname;
-- Auditoria de prontidão, sem ler valores individuais de links.
select platform,count(*) as total,count(*) filter(where published is true) as published,
 count(*) filter(where published is not true) as pending,
 count(*) filter(where price_cents is null or price_cents<=0 or affiliate_url is null or length(trim(affiliate_url))=0) as incomplete
from public.products group by platform order by platform;
select count(*) as duplicate_link_groups
from (select affiliate_url from public.products where affiliate_url is not null group by affiliate_url having count(*)>1) d;
select to_regprocedure('public.kr_bridge_publish(uuid[])') is not null as bridge_rpc_exists;
rollback;
