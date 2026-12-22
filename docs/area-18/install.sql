-- Revisão somente. Executar após aprovação em banco de teste, nunca automaticamente.
BEGIN;
CREATE TABLE public.kr_age_access (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  verified_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  CHECK (expires_at > verified_at)
);
CREATE TABLE public.kr_adult_products (
  id text PRIMARY KEY,
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 200),
  category text NOT NULL CHECK (category IN ('moda','beleza','casa')),
  platform text NOT NULL CHECK (platform IN ('shopee','mercado-livre')),
  price_cents integer NOT NULL CHECK (price_cents > 0),
  affiliate_url text NOT NULL UNIQUE,
  price_date date NOT NULL,
  published boolean NOT NULL DEFAULT false,
  CHECK ((platform='shopee' AND affiliate_url ~ '^https://s[.]shopee[.]com[.]br/[A-Za-z0-9]+$') OR
         (platform='mercado-livre' AND affiliate_url ~ '^https://meli[.]la/[A-Za-z0-9]+$'))
);
ALTER TABLE public.kr_age_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kr_adult_products ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.kr_age_access, public.kr_adult_products FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.kr_age_access, public.kr_adult_products TO authenticated;
CREATE POLICY age_own_current ON public.kr_age_access FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) AND revoked_at IS NULL AND verified_at <= now() AND expires_at > now());
CREATE POLICY adult_verified_only ON public.kr_adult_products FOR SELECT TO authenticated
  USING (published AND EXISTS (
    SELECT 1 FROM public.kr_age_access a
    WHERE a.user_id = (SELECT auth.uid()) AND a.revoked_at IS NULL
      AND a.verified_at <= now() AND a.expires_at > now()
  ));
COMMIT;
