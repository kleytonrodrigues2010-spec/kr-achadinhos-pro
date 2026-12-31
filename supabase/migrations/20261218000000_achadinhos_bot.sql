-- Importação automática e controle de publicação para o KR Achadinhos BOT.
-- Execute depois de 20261211000000_init.sql. Pode ser executado novamente.

alter table public.products add column if not exists bot_checked_at timestamptz;
alter table public.products add column if not exists bot_expires_at timestamptz;
alter table public.products add column if not exists bot_expired boolean not null default false;

-- Ofertas expiradas ficam indisponíveis ao público ainda que o worker pare.
drop policy if exists products_public_read on public.products;
create policy products_public_read on public.products
  for select to anon, authenticated
  using (public.is_admin() or (published and (bot_expires_at is null or bot_expires_at > now())));

create table if not exists public.kr_bot_instagram_posts (
  product_id text primary key references public.products(id) on delete cascade,
  state text not null check (state in ('processing', 'ready', 'published', 'review')),
  name text not null,
  price_cents integer not null,
  image_url text not null,
  affiliate_url text not null,
  container_id text,
  media_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.kr_bot_instagram_posts enable row level security;
drop policy if exists kr_bot_instagram_admin_read on public.kr_bot_instagram_posts;
create policy kr_bot_instagram_admin_read on public.kr_bot_instagram_posts
  for select to authenticated using (public.is_admin());

create or replace function public.kr_bot_expire_offers()
returns integer language plpgsql set search_path = public as $$
declare
  removed integer;
begin
  update public.products
    set published = false, bot_expired = true
    where bot_expires_at <= now() and published;
  get diagnostics removed = row_count;
  return removed;
end;
$$;

create or replace function public.kr_bot_ingest_shopee(p_offers jsonb, p_publish boolean)
returns integer language plpgsql set search_path = public as $$
declare
  offer record;
  imported integer := 0;
  affected integer;
begin
  if p_offers is null or jsonb_typeof(p_offers) <> 'array' or jsonb_array_length(p_offers) > 5 then
    raise exception 'Lote inválido';
  end if;
  perform pg_advisory_xact_lock(824191, 1);
  for offer in select * from jsonb_to_recordset(p_offers) as x(
    id text, name text, category text, price_cents integer,
    description text, tags jsonb, image_url text, affiliate_url text,
    checked_at timestamptz, expires_at timestamptz
  ) loop
    if offer.id is null or offer.id !~ '^krbot-shopee-[0-9]{1,20}-[0-9]{1,20}$'
      or offer.name is null or char_length(offer.name) not between 1 and 240
      or offer.category is null or offer.category not in ('tecnologia','casa','cozinha','beleza','moda','academia','ferramentas','automotivo')
      or offer.price_cents is null or offer.price_cents <= 0
      or offer.affiliate_url is null or offer.affiliate_url !~ '^https://([a-zA-Z0-9-]+\.)*(shopee\.com\.br|shope\.ee)/'
      or offer.image_url is null or offer.image_url !~ '^https://([a-zA-Z0-9-]+\.)*susercontent\.com/'
      or offer.checked_at is null or offer.checked_at < now() - interval '30 minutes'
      or offer.checked_at > now() + interval '5 minutes'
      or offer.expires_at is null or offer.expires_at <= now()
      or offer.expires_at > offer.checked_at + interval '12 hours' then
      continue;
    end if;
    -- Não duplica um link de afiliado que já foi cadastrado pelo administrador.
    if exists (select 1 from public.products p where p.affiliate_url = offer.affiliate_url and p.id <> offer.id) then
      continue;
    end if;
    insert into public.products as p (
      id, name, category, platform, price_cents, description, tags, image_url,
      affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
      published, deal_of_day, bot_checked_at, bot_expires_at, bot_expired
    ) values (
      offer.id, offer.name, offer.category, 'shopee', offer.price_cents,
      coalesce(offer.description, ''), coalesce(offer.tags, '[]'::jsonb), offer.image_url,
      offer.affiliate_url, offer.checked_at, offer.expires_at,
      coalesce(p_publish, false), true, offer.checked_at, offer.expires_at, false
    ) on conflict (id) do update set
      name = excluded.name,
      price_cents = excluded.price_cents,
      image_url = excluded.image_url,
      affiliate_url = excluded.affiliate_url,
      affiliate_link_created_at = excluded.affiliate_link_created_at,
      affiliate_link_expires_at = excluded.affiliate_link_expires_at,
      published = case when p.bot_expired then coalesce(p_publish, false) else p.published end,
      bot_checked_at = excluded.bot_checked_at,
      bot_expires_at = excluded.bot_expires_at,
      bot_expired = false
    where p.platform = 'shopee' and p.bot_checked_at is not null
      and p.bot_checked_at <= excluded.bot_checked_at;
    get diagnostics affected = row_count;
    imported := imported + affected;
  end loop;
  return imported;
end;
$$;

-- Um produto só entra na fila uma vez. Reservas incertas exigem revisão
-- manual, evitando a publicação duplicada quando o Instagram demora a responder.
create or replace function public.kr_bot_claim_instagram(p_daily_limit integer)
returns table (
  product_id text, name text, platform text, price_cents integer,
  image_url text, affiliate_url text, affiliate_link_expires_at timestamptz,
  container_id text
) language plpgsql set search_path = public as $$
declare
  candidate text;
begin
  perform pg_advisory_xact_lock(824191, 2);
  update public.kr_bot_instagram_posts j set state = 'review', updated_at = now()
    where (j.state = 'processing' and j.updated_at < now() - interval '2 hours')
    or (j.state = 'ready' and (
      j.created_at < now() - interval '23 hours'
      or not exists (
        select 1 from public.products p where p.id = j.product_id and p.published
          and (p.bot_expires_at is null or p.bot_expires_at > now())
          and (p.affiliate_link_expires_at is null or p.affiliate_link_expires_at > now())
          and p.name = j.name and p.price_cents = j.price_cents
          and p.image_url = j.image_url and p.affiliate_url = j.affiliate_url
      )
    ));
  select j.product_id into candidate from public.kr_bot_instagram_posts j
    where j.state = 'ready' order by j.created_at limit 1;
  if candidate is not null then
    update public.kr_bot_instagram_posts j set state = 'processing', updated_at = now()
      where j.product_id = candidate;
  else
    if (select count(*) from public.kr_bot_instagram_posts j where j.created_at >= now() - interval '24 hours')
        >= greatest(1, least(coalesce(p_daily_limit, 3), 4)) then
      return;
    end if;
    select p.id into candidate from public.products p
      where p.published and p.updated_at >= now() - interval '24 hours'
        and (p.bot_expires_at is null or p.bot_expires_at > now())
        and (p.affiliate_link_expires_at is null or p.affiliate_link_expires_at > now())
        and p.image_url is not null and p.affiliate_url is not null
        and not exists (select 1 from public.kr_bot_instagram_posts j where j.product_id = p.id)
      order by p.updated_at desc, p.id limit 1;
    if candidate is null then return; end if;
    insert into public.kr_bot_instagram_posts (product_id, state, name, price_cents, image_url, affiliate_url)
      select p.id, 'processing', p.name, p.price_cents, p.image_url, p.affiliate_url
      from public.products p where p.id = candidate;
  end if;
  return query select p.id, p.name, p.platform, p.price_cents, p.image_url, p.affiliate_url,
    p.affiliate_link_expires_at, j.container_id
    from public.products p join public.kr_bot_instagram_posts j on j.product_id = p.id
    where p.id = candidate;
end;
$$;

create or replace function public.kr_bot_update_instagram(
  p_product_id text, p_state text, p_container_id text, p_media_id text
) returns boolean language plpgsql set search_path = public as $$
declare
  affected integer;
begin
  if p_state is null or p_state not in ('ready', 'published', 'review') then raise exception 'Estado inválido'; end if;
  update public.kr_bot_instagram_posts j
    set state = p_state, container_id = coalesce(p_container_id, j.container_id),
        media_id = coalesce(p_media_id, j.media_id), updated_at = now()
    where j.product_id = p_product_id and j.state = 'processing';
  get diagnostics affected = row_count;
  return affected = 1;
end;
$$;

-- Funções privadas do worker: o site continua usando sua chave pública e RLS.
revoke all on function public.kr_bot_expire_offers() from public, anon, authenticated;
revoke all on function public.kr_bot_ingest_shopee(jsonb, boolean) from public, anon, authenticated;
revoke all on function public.kr_bot_claim_instagram(integer) from public, anon, authenticated;
revoke all on function public.kr_bot_update_instagram(text, text, text, text) from public, anon, authenticated;
grant execute on function public.kr_bot_expire_offers() to service_role;
grant execute on function public.kr_bot_ingest_shopee(jsonb, boolean) to service_role;
grant execute on function public.kr_bot_claim_instagram(integer) to service_role;
grant execute on function public.kr_bot_update_instagram(text, text, text, text) to service_role;
