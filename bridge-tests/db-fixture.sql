-- Banco descartável de CI. Não executar em um projeto Supabase real.
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE SCHEMA auth;
GRANT USAGE ON SCHEMA auth TO anon, authenticated;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
  SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;
CREATE FUNCTION public.is_admin() RETURNS boolean LANGUAGE sql STABLE AS $$
 SELECT coalesce(auth.uid() IN ('00000000-0000-4000-8000-000000000001'::uuid, '00000000-0000-4000-8000-000000000002'::uuid), false);
$$;
CREATE TABLE public.products(
 id text PRIMARY KEY, name text NOT NULL, description text, image_url text,
 affiliate_url text NOT NULL, platform text NOT NULL
   CHECK(platform IN ('mercadolivre','shopee','amazon','tiktok-shop')),
 price_cents int, category text NOT NULL DEFAULT 'geral',
 affiliate_link_created_at timestamptz, affiliate_link_expires_at timestamptz,
 published boolean NOT NULL DEFAULT true
);
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY products_public_read ON public.products FOR SELECT USING (published);
CREATE POLICY products_admin_all ON public.products FOR ALL TO authenticated
 USING (public.is_admin()) WITH CHECK (public.is_admin());
INSERT INTO public.products(id,name,affiliate_url,platform,price_cents)
 VALUES('existing','Fixture de produto existente','https://meli.la/existing','mercadolivre',1000);
