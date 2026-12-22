\set ON_ERROR_STOP on
-- Prova de isolamento e comportamento da migração em banco descartável.
SET ROLE anon;
DO $$ BEGIN
 IF (SELECT count(*) FROM public.products) <> 1 THEN RAISE EXCEPTION 'leitura pública indisponível'; END IF;
  BEGIN PERFORM count(*) FROM public.kr_bridge_queue; RAISE EXCEPTION 'anon conseguiu ler fila';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM * FROM public.kr_bridge_publish(ARRAY['00000000-0000-4000-8000-000000000099'::uuid]); RAISE EXCEPTION 'anon executou RPC';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;

SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',false);
DO $$ BEGIN
 IF (SELECT count(*) FROM public.kr_bridge_queue) <> 0 THEN RAISE EXCEPTION 'fila vazou para não admin'; END IF;
 BEGIN INSERT INTO public.products(id,name,affiliate_url,platform) VALUES('denied','Não autorizado','https://meli.la/denied','mercado-livre'); RAISE EXCEPTION 'produto inserido por não admin';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN INSERT INTO public.kr_bridge_queue(affiliate_url,platform) VALUES('https://meli.la/denied','mercado-livre'); RAISE EXCEPTION 'inserção não admin aceita';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM * FROM public.kr_bridge_publish(ARRAY['00000000-0000-4000-8000-000000000099'::uuid]); RAISE EXCEPTION 'RPC não admin aceito';
 EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'Acesso negado' THEN RAISE; END IF; END;
END $$;

SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
INSERT INTO public.kr_bridge_queue(id,affiliate_url,platform,name,price_cents,category,link_date,confirmed)
VALUES
 ('00000000-0000-4000-8000-000000000011','https://meli.la/fixture?af=ABC%2B#original','mercado-livre','Produto de teste',1990,'casa',current_date-1,true),
 ('00000000-0000-4000-8000-000000000012','https://meli.la/existing','mercado-livre','Não sobrescrever',321,'casa',current_date-1,true),
 ('00000000-0000-4000-8000-000000000013','https://meli.la.evil.test/fixture','mercado-livre','Domínio inválido',500,'casa',current_date-1,true),
 ('00000000-0000-4000-8000-000000000014','https://vt.tiktok.com/expired','tiktok-shop','Link vencido',500,'casa',current_date-101,true),
 ('00000000-0000-4000-8000-000000000015','https://s.shopee.com.br/unconfirmed','shopee','Sem confirmação',500,'casa',current_date-1,false);
DO $$ BEGIN
 IF (SELECT count(*) FROM public.products) <> 1 THEN RAISE EXCEPTION 'inclusão na fila publicou produto'; END IF;
 BEGIN INSERT INTO public.kr_bridge_queue(affiliate_url,platform) VALUES('https://meli.la/existing','mercado-livre'); RAISE EXCEPTION 'duplicata na fila aceita';
 EXCEPTION WHEN unique_violation THEN NULL; END;
END $$;

SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
DO $$ BEGIN
 IF (SELECT count(*) FROM public.kr_bridge_queue) <> 0 THEN RAISE EXCEPTION 'fila de outro admin vazou'; END IF;
 IF (SELECT count(*) FROM public.kr_bridge_publish(ARRAY['00000000-0000-4000-8000-000000000011'::uuid])) <> 0 THEN RAISE EXCEPTION 'outro admin publicou fila alheia'; END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
DO $$ DECLARE result jsonb; BEGIN
 SELECT jsonb_object_agg(queue_id::text,outcome) INTO result FROM public.kr_bridge_publish(ARRAY[
 '00000000-0000-4000-8000-000000000011'::uuid,'00000000-0000-4000-8000-000000000012'::uuid,
 '00000000-0000-4000-8000-000000000013'::uuid,'00000000-0000-4000-8000-000000000014'::uuid,
 '00000000-0000-4000-8000-000000000015'::uuid]);
 IF result IS DISTINCT FROM '{"00000000-0000-4000-8000-000000000011":"published","00000000-0000-4000-8000-000000000012":"duplicate","00000000-0000-4000-8000-000000000013":"invalid","00000000-0000-4000-8000-000000000014":"invalid","00000000-0000-4000-8000-000000000015":"invalid"}'::jsonb
 THEN RAISE EXCEPTION 'resultados incorretos: %',result; END IF;
 IF (SELECT count(*) FROM public.products) <> 2 THEN RAISE EXCEPTION 'contagem incorreta'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.products WHERE id='existing' AND name='Fixture de produto existente' AND price_cents=1000) THEN RAISE EXCEPTION 'produto existente alterado'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.products WHERE affiliate_url='https://meli.la/fixture?af=ABC%2B#original' AND platform='mercado-livre') THEN RAISE EXCEPTION 'link original não preservado'; END IF;
 IF (SELECT count(*) FROM public.kr_bridge_publish(ARRAY['00000000-0000-4000-8000-000000000011'::uuid])) <> 0 THEN RAISE EXCEPTION 'reprocessou produto publicado'; END IF;
END $$;
RESET ROLE;
SELECT 'PASS: migração, RLS, isolamento, confirmação, publicação e duplicatas no PostgreSQL descartável' AS resultado;
