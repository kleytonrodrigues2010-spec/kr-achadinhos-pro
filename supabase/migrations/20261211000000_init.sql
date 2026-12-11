-- KR Achadinhos PRO — Supabase (Auth + Database + Storage)
-- Rode este arquivo inteiro no SQL Editor do Supabase, depois rode supabase/seed.sql.
-- Tabelas espelham o antigo db/schema.ts (Netlify Database/Drizzle).

create table if not exists public.admin_users (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);

-- Admin = app_metadata.role = 'admin' OU e-mail presente em admin_users.
-- A tabela admin_users não tem política de escrita: só o SQL Editor
-- (postgres/service_role) consegue incluir administradores.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
      or exists (
        select 1 from public.admin_users a
        where a.email = lower(coalesce(auth.jwt() ->> 'email', ''))
      );
$$;
grant execute on function public.is_admin() to anon, authenticated;

create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null check (category in
    ('tecnologia','casa','cozinha','beleza','moda','academia','ferramentas','automotivo')),
  platform text not null check (platform in ('shopee','mercado-livre','tiktok-shop')),
  price_cents integer not null check (price_cents > 0),
  description text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  tags jsonb not null default '[]'::jsonb,
  image_url text,
  affiliate_url text,
  affiliate_link_created_at timestamptz,
  affiliate_link_expires_at timestamptz,
  compare_group text,
  featured boolean not null default false,
  deal_of_day boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_platform_idx on public.products (platform);
create index if not exists products_compare_group_idx on public.products (compare_group);
create index if not exists products_published_updated_idx on public.products (published, updated_at desc);

create table if not exists public.commissions (
  id bigint generated always as identity primary key,
  date date not null,
  platform text not null check (platform in ('shopee','mercado-livre','tiktok-shop')),
  product_id text references public.products (id) on delete set null,
  amount_cents integer not null check (amount_cents >= 0),
  status text not null default 'pendente'
    check (status in ('pendente','aprovada','paga','cancelada')),
  notes text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists commissions_platform_idx on public.commissions (platform);
create index if not exists commissions_date_idx on public.commissions (date);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists products_touch_updated_at on public.products;
create trigger products_touch_updated_at
  before update on public.products
  for each row execute function public.touch_updated_at();

alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.commissions enable row level security;

-- admin_users: cada usuário só enxerga o próprio registro (para o site
-- saber se ele é admin). Ninguém escreve pela API.
drop policy if exists admin_users_select_own on public.admin_users;
create policy admin_users_select_own on public.admin_users
  for select to authenticated
  using (email = lower(coalesce(auth.jwt() ->> 'email', '')) or public.is_admin());

-- products: leitura pública só dos publicados; admin lê e escreve tudo.
drop policy if exists products_public_read on public.products;
create policy products_public_read on public.products
  for select to anon, authenticated
  using (published = true or public.is_admin());

drop policy if exists products_admin_insert on public.products;
create policy products_admin_insert on public.products
  for insert to authenticated with check (public.is_admin());

drop policy if exists products_admin_update on public.products;
create policy products_admin_update on public.products
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists products_admin_delete on public.products;
create policy products_admin_delete on public.products
  for delete to authenticated using (public.is_admin());

-- commissions: somente admin, em qualquer operação.
drop policy if exists commissions_admin_all on public.commissions;
create policy commissions_admin_all on public.commissions
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Storage: bucket público de imagens de produto (leitura pública,
-- envio/alteração/exclusão só admin, até 4 MB, só imagens).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images', 'product-images', true, 4194304,
  array['image/jpeg','image/png','image/webp','image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists product_images_public_read on storage.objects;
create policy product_images_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists product_images_admin_insert on storage.objects;
create policy product_images_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists product_images_admin_update on storage.objects;
create policy product_images_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists product_images_admin_delete on storage.objects;
create policy product_images_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

-- Depois de criar o usuário admin em Authentication > Users, libere ele assim
-- (troque pelo e-mail real do administrador):
-- insert into public.admin_users (email) values ('seu-email@exemplo.com')
-- on conflict (email) do nothing;
