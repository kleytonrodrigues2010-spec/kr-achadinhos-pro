-- Banco descartável de CI; não executar no Supabase real.
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE SCHEMA auth;
GRANT USAGE ON SCHEMA auth TO anon, authenticated;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
 SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;
CREATE SCHEMA kr_private;
REVOKE ALL ON SCHEMA kr_private FROM PUBLIC,anon;
GRANT USAGE ON SCHEMA kr_private TO authenticated;
CREATE FUNCTION kr_private.is_admin() RETURNS boolean LANGUAGE sql STABLE AS $$
 SELECT coalesce(auth.uid() IN ('00000000-0000-4000-8000-000000000001'::uuid,'00000000-0000-4000-8000-000000000002'::uuid),false);
$$;
REVOKE EXECUTE ON FUNCTION kr_private.is_admin() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION kr_private.is_admin() TO authenticated;
CREATE FUNCTION public.is_admin() RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT false $$;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC,anon,authenticated;
CREATE TABLE public.products(
 id text PRIMARY KEY, name text NOT NULL, description text, image_url text,
 affiliate_url text NOT NULL, platform text NOT NULL CHECK(platform IN ('mercadolivre','shopee','amazon','tiktok-shop')),
 price_cents int, category text NOT NULL DEFAULT 'geral',
 affiliate_link_created_at timestamptz, affiliate_link_expires_at timestamptz,
 published boolean NOT NULL DEFAULT true
);
CREATE TABLE public.commissions(
 id bigint generated always as identity primary key, date date NOT NULL,
 platform text NOT NULL CHECK(platform IN ('mercadolivre','shopee','amazon')),
 product_id text REFERENCES public.products(id) ON DELETE SET NULL,
 amount_cents integer NOT NULL DEFAULT 0, status text NOT NULL DEFAULT 'pendente' CHECK(status IN ('pendente','confirmada','paga'))
);
CREATE TABLE public.admin_users(email text primary key);
GRANT USAGE ON SCHEMA public TO anon, authenticated;
REVOKE ALL ON public.products,public.commissions,public.admin_users FROM anon,authenticated,PUBLIC;
GRANT SELECT ON public.products TO anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.products,public.commissions TO authenticated;
GRANT SELECT ON public.admin_users TO authenticated;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
CREATE POLICY products_public_read ON public.products FOR SELECT USING (published = true);
CREATE POLICY products_admin_all ON public.products FOR ALL TO authenticated
 USING ((SELECT kr_private.is_admin())) WITH CHECK ((SELECT kr_private.is_admin()));
CREATE POLICY commissions_admin_all ON public.commissions FOR ALL TO authenticated
 USING ((SELECT kr_private.is_admin())) WITH CHECK ((SELECT kr_private.is_admin()));
CREATE POLICY admin_users_admin_read ON public.admin_users FOR SELECT TO authenticated USING ((SELECT kr_private.is_admin()));
INSERT INTO public.products(id,name,affiliate_url,platform,price_cents)
 VALUES('existing','Fixture de produto existente','https://meli.la/existing','mercadolivre',1000);
INSERT INTO public.commissions(date,platform,product_id,amount_cents,status) VALUES(current_date,'mercadolivre','existing',1234,'confirmada');
