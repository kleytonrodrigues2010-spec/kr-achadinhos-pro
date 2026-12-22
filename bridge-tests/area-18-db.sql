-- Disposable CI database only; fixture users and links are synthetic.
INSERT INTO auth.users(id) VALUES
('00000000-0000-4000-8000-000000000011'),
('00000000-0000-4000-8000-000000000012'),
('00000000-0000-4000-8000-000000000013'),
('00000000-0000-4000-8000-000000000014');
INSERT INTO public.kr_age_access(user_id,verified_at,expires_at,revoked_at) VALUES
('00000000-0000-4000-8000-000000000011',now()-interval '1 day',now()+interval '1 day',null),
('00000000-0000-4000-8000-000000000013',now()-interval '2 days',now()-interval '1 day',null),
('00000000-0000-4000-8000-000000000014',now()-interval '1 day',now()+interval '1 day',now());
INSERT INTO public.kr_adult_products(id,name,category,platform,price_cents,affiliate_url,price_date,published) VALUES
('fixture1','Fixture','moda','shopee',1000,'https://s.shopee.com.br/Fake1',current_date,true),
('fixture2','Fixture draft','moda','shopee',1000,'https://s.shopee.com.br/Fake2',current_date,false);
SET ROLE anon;
DO $$ BEGIN
  BEGIN PERFORM * FROM public.kr_adult_products; RAISE EXCEPTION 'anon allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM * FROM public.kr_age_access; RAISE EXCEPTION 'anon age access allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000012',false);
DO $$ BEGIN
  IF (SELECT count(*) FROM public.kr_adult_products) <> 0 THEN RAISE EXCEPTION 'unverified access'; END IF;
  BEGIN INSERT INTO public.kr_age_access(user_id,expires_at) VALUES ('00000000-0000-4000-8000-000000000012',now()+interval '1 day'); RAISE EXCEPTION 'self approval'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000013',false);
DO $$ BEGIN IF (SELECT count(*) FROM public.kr_adult_products) <> 0 THEN RAISE EXCEPTION 'expired access'; END IF; END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000014',false);
DO $$ BEGIN IF (SELECT count(*) FROM public.kr_adult_products) <> 0 THEN RAISE EXCEPTION 'revoked access'; END IF; END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000011',false);
DO $$ BEGIN
  IF (SELECT count(*) FROM public.kr_adult_products) <> 1 THEN RAISE EXCEPTION 'verified access or draft isolation failed'; END IF;
  IF (SELECT count(*) FROM public.kr_age_access) <> 1 THEN RAISE EXCEPTION 'other users exposed'; END IF;
  BEGIN UPDATE public.kr_adult_products SET published=true; RAISE EXCEPTION 'client write allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
