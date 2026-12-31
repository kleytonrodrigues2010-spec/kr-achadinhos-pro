-- Exclusivo do banco kr-achadinhos-bot. Não aplicar no banco do catálogo/FinanceKR.
-- Não altera nenhuma das seis tabelas existentes.
create table public.kr_bot_drafts (
  id text primary key check (id ~ '^krbot-shopee-[0-9]{1,20}-[0-9]{1,20}$'),
  name text not null check (char_length(name) between 1 and 240),
  category text not null check (category in ('casa','beleza','cozinha','automotivo','tecnologia','academia','moda','ferramentas')),
  price_cents integer not null check (price_cents > 0),
  image_url text not null check (
    image_url ~ '^https://([a-zA-Z0-9-]+\.)*susercontent\.com/'
    or image_url ~ '^https://cf\.shopee\.com\.br/file/[A-Za-z0-9_-]{12,180}$'
  ),
  affiliate_url text not null unique check (affiliate_url ~ '^https://([a-zA-Z0-9-]+\.)*(shopee\.com\.br|shopee\.ee)/'),
  checked_at timestamptz not null,
  expires_at timestamptz not null,
  discount numeric not null check (discount between 0 and 100),
  -- Classificação interna do campo informado pela API; todo registro é um rascunho privado.
  radar_class text generated always as (
    case when discount >= 30 then 'superOffer' when discount >= 10 then 'priorityOffer'
         when discount >= 5 then 'reviewPick' else 'reviewOnly' end
  ) stored,
  discount_review_only boolean generated always as (discount < 10) stored,
  commission numeric not null check (commission > 0 and commission <= 1),
  check (expires_at > checked_at and expires_at <= checked_at + interval '12 hours')
);
alter table public.kr_bot_drafts enable row level security;
revoke all on table public.kr_bot_drafts from public, anon, authenticated;
grant select, insert, update on table public.kr_bot_drafts to service_role;

create function public.kr_bot_stage_shopee(p_offers jsonb)
returns integer language plpgsql security invoker set search_path = '' as $$
declare
  offer record;
  affected integer;
  imported integer := 0;
begin
  if p_offers is null or jsonb_typeof(p_offers) <> 'array' then raise exception 'Lote inválido'; end if;
  if jsonb_array_length(p_offers) > 5 then raise exception 'Lote grande'; end if;
  perform pg_advisory_xact_lock(824191, 3);
  for offer in select * from jsonb_to_recordset(p_offers) as x(
    id text, name text, category text, price_cents integer, image_url text, affiliate_url text,
    checked_at timestamptz, expires_at timestamptz, discount numeric, commission numeric
  ) loop
    if offer.checked_at is null or offer.checked_at < now() - interval '30 minutes'
       or offer.checked_at > now() + interval '5 minutes'
       or offer.expires_at is null or offer.expires_at <= now() then continue; end if;
    if exists (select 1 from public.kr_bot_drafts d where d.affiliate_url = offer.affiliate_url and d.id <> offer.id) then continue; end if;
    insert into public.kr_bot_drafts as d (id,name,category,price_cents,image_url,affiliate_url,checked_at,expires_at,discount,commission)
    values (offer.id,offer.name,offer.category,offer.price_cents,offer.image_url,offer.affiliate_url,offer.checked_at,offer.expires_at,offer.discount,offer.commission)
    on conflict (id) do update set name=excluded.name,category=excluded.category,price_cents=excluded.price_cents,
      image_url=excluded.image_url,affiliate_url=excluded.affiliate_url,checked_at=excluded.checked_at,expires_at=excluded.expires_at,
      discount=excluded.discount,commission=excluded.commission where d.checked_at < excluded.checked_at;
    get diagnostics affected = row_count;
    imported := imported + affected;
  end loop;
  return imported;
end;
$$;
revoke all on function public.kr_bot_stage_shopee(jsonb) from public, anon, authenticated;
grant execute on function public.kr_bot_stage_shopee(jsonb) to service_role;
