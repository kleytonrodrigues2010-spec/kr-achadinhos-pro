-- SOMENTE no projeto dedicado askkhthpplwfzvmmsztj, após aprovação.
-- Migração nova e independente, não altera catálogo, drafts ou RPC existentes.
begin;
create table public.kr_radar_runs_v71 (
  run_at timestamptz primary key,
  rows jsonb not null,
  recorded_at timestamptz not null default now(),
  check (jsonb_typeof(rows) = 'array'),
  check (jsonb_array_length(rows) <= 12),
  check (octet_length(rows::text) <= 65536)
);
alter table public.kr_radar_runs_v71 enable row level security;
alter table public.kr_radar_runs_v71 force row level security;
revoke all on public.kr_radar_runs_v71 from public, anon, authenticated, service_role;
grant select, insert, delete on public.kr_radar_runs_v71 to service_role;

create function public.kr_bot_capture_radar_v71(p_run_at timestamptz, p_rows jsonb)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare r jsonb; o jsonb; selected_count integer := 0; inserted integer;
begin
  if p_run_at is null or p_run_at < now() - interval '10 minutes'
    or p_run_at > now() + interval '1 minute'
    or extract(minute from p_run_at at time zone 'UTC') not in (7,37)
    or extract(second from p_run_at) <> 0 then raise exception 'Horário inválido'; end if;
  if p_rows is null or jsonb_typeof(p_rows) <> 'array' then raise exception 'Lote inválido'; end if;
  if jsonb_array_length(p_rows) > 12 or octet_length(p_rows::text) > 65536 then raise exception 'Lote grande'; end if;
  for r in select value from jsonb_array_elements(p_rows) loop
    if jsonb_typeof(r) <> 'object' or not (r ? 'id')
      or (r->>'id' is not null and r->>'id' !~ '^krbot-shopee-[0-9]{1,20}-[0-9]{1,20}$')
      then raise exception 'Identificador inválido'; end if;
    if r->>'status' = 'selected' then
      selected_count := selected_count + 1;
      o := r->'offer';
      if (r - array['id','status','rank','offer','review']) <> '{}'::jsonb
        or r->>'id' is null or r->>'review' is distinct from 'pending'
        or coalesce(r->>'rank','') !~ '^[1-5]$'
        or jsonb_typeof(o) is distinct from 'object'
        or (o - array['id','name','category','price_cents','image_url','affiliate_url','checked_at','expires_at','discount','commission']) <> '{}'::jsonb
        or o->>'id' is distinct from r->>'id'
        or coalesce(char_length(o->>'name'),0) not between 1 and 240
        or coalesce(o->>'category','') not in ('casa','beleza','cozinha','automotivo','tecnologia','academia','moda','ferramentas')
        or coalesce(o->>'price_cents','') !~ '^[1-9][0-9]{0,9}$'
        or (o->>'price_cents')::numeric > 2147483647
        or coalesce(o->>'affiliate_url','') !~ '^https://([a-zA-Z0-9-]+\.)*(shopee\.com\.br|shopee\.ee)/'
        or not (coalesce(o->>'image_url','') ~ '^https://([a-zA-Z0-9-]+\.)*susercontent\.com/' or
          coalesce(o->>'image_url','') ~ '^https://cf\.shopee\.com\.br/file/[A-Za-z0-9_-]{12,180}$')
        or jsonb_typeof(o->'discount') is distinct from 'number' or (o->>'discount')::numeric not between 0 and 100
        or jsonb_typeof(o->'commission') is distinct from 'number' or (o->>'commission')::numeric <= 0 or (o->>'commission')::numeric > 1
        or o->>'checked_at' is null or (o->>'checked_at')::timestamptz < p_run_at
        or (o->>'checked_at')::timestamptz >= p_run_at + interval '1 minute'
        or o->>'expires_at' is null or (o->>'expires_at')::timestamptz <= p_run_at
        or (o->>'expires_at')::timestamptz > (o->>'checked_at')::timestamptz + interval '12 hours'
        then raise exception 'Candidato inválido'; end if;
    elsif r->>'status' = 'rejected' then
      if (r - array['id','status','reason']) <> '{}'::jsonb or coalesce(r->>'reason','') not in
        ('invalidNode','invalidId','invalidName','invalidPrice','priceRange','invalidDiscount','discountBelowMinimum',
         'invalidCommission','invalidAffiliateLink','invalidImage','invalidPeriod','notStarted','expired','conflict','duplicate','rankingLimit')
        then raise exception 'Rejeição inválida'; end if;
    else raise exception 'Estado inválido';
    end if;
  end loop;
  if selected_count > 5 or selected_count <> (select count(distinct e->>'id') from jsonb_array_elements(p_rows) e where e->>'status'='selected')
    or selected_count <> (select count(distinct e->>'rank') from jsonb_array_elements(p_rows) e where e->>'status'='selected')
    then raise exception 'Seleção inválida'; end if;
  perform pg_advisory_xact_lock(824191, 71);
  -- Retenção limitada; limpeza somente na próxima captura autorizada.
  delete from public.kr_radar_runs_v71 where run_at < now() - interval '7 days';
  insert into public.kr_radar_runs_v71(run_at, rows) values(p_run_at, p_rows) on conflict (run_at) do nothing;
  get diagnostics inserted = row_count;
  return inserted = 1;
end;
$$;
revoke all on function public.kr_bot_capture_radar_v71(timestamptz,jsonb) from public, anon, authenticated, service_role;
grant execute on function public.kr_bot_capture_radar_v71(timestamptz,jsonb) to service_role;
commit;
