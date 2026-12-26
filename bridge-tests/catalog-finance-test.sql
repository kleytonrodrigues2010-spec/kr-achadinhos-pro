\set ON_ERROR_STOP on
-- Exclusivamente no PostgreSQL descartável. Nunca registra vendas em produção.
BEGIN;
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.commissions WHERE platform='mercadolivre' AND status='confirmada' AND amount_cents=1234 AND notes='') THEN RAISE EXCEPTION 'Registro legado não preservado'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.products WHERE id='existing' AND platform='mercadolivre' AND affiliate_url='https://meli.la/existing' AND price_cents=1000) THEN RAISE EXCEPTION 'Produto legado não preservado'; END IF;
 IF to_regclass('public.kr_bridge_queue') IS NOT NULL THEN RAISE EXCEPTION 'Compatibilidade instalou Bridge'; END IF;
END $$;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
DO $$ DECLARE p text; st text; new_id bigint; BEGIN
 FOREACH p IN ARRAY ARRAY['shopee','mercado-livre','tiktok-shop','amazon'] LOOP
  INSERT INTO public.products(id,name,affiliate_url,platform,published,price_cents) VALUES('draft-'||p,'Fixture sem link',NULL,p,false,100);
  BEGIN INSERT INTO public.products(id,name,platform,published) VALUES('bad-'||p,'Fixture sem link',p,true); RAISE EXCEPTION 'Publicado sem link'; EXCEPTION WHEN check_violation THEN NULL; END;
  FOREACH st IN ARRAY ARRAY['pendente','aprovada','paga','cancelada'] LOOP
    INSERT INTO public.commissions(date,platform,product_id,amount_cents,status,notes) VALUES(current_date,p,'draft-'||p,0,st,'Teste descartável') RETURNING id INTO new_id;
    IF NOT EXISTS(SELECT 1 FROM public.commissions WHERE id=new_id AND notes='Teste descartável') THEN RAISE EXCEPTION 'Comissão não lida'; END IF;
    UPDATE public.commissions SET status='paga' WHERE id=new_id;
    DELETE FROM public.commissions WHERE id=new_id;
  END LOOP;
 END LOOP;
 IF (SELECT count(*) FROM public.products)<>5 THEN RAISE EXCEPTION 'Admin não vê todos os produtos'; END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',true);
DO $$ BEGIN
 IF (SELECT count(*) FROM public.products)<>1 OR EXISTS(SELECT 1 FROM public.commissions) THEN RAISE EXCEPTION 'RLS não admin falhou'; END IF;
 BEGIN INSERT INTO public.commissions(date,platform,amount_cents,status,notes) VALUES(current_date,'amazon',0,'pendente','Teste'); RAISE EXCEPTION 'Não admin gravou comissão'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET LOCAL ROLE anon;
DO $$ BEGIN
 IF (SELECT count(*) FROM public.products)<>1 THEN RAISE EXCEPTION 'Rascunho visível para anon'; END IF;
 BEGIN PERFORM count(*) FROM public.commissions; RAISE EXCEPTION 'Anon viu comissão'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'PASS: quatro plataformas, aliases, quatro status, observações, rascunhos, identidade e RLS (CI somente)' AS resultado;
