-- Correção de fotos dos produtos REMOTOS (linhas que só existem no banco,
-- fora dos seeds) — gerado em 27/12/2026 a partir dos links de afiliado do
-- próprio Kleyton. Fotos reais dos anúncios, validadas (HTTP 200 + imagem).
-- Rodar no SQL Editor do Supabase (a chave pública não tem permissão de
-- UPDATE — erro 42501 — por isso a correção dos remotos é por aqui ou pelo
-- admin). Só mexe em image_url; não altera preço, link nem nome.

-- Shopee (og:image do anúncio, título conferido)
update public.products set image_url = 'https://down-br.img.susercontent.com/file/0fbbc139a6e5327672ef6a6d6bd90b40'
  where id = 'organizador-de-cabos-opcao-2-pcs-a-partir-de-06ee8d';
update public.products set image_url = 'https://down-br.img.susercontent.com/file/br-11134207-820m4-mt6ms6ockoasbe'
  where id = 'kr-pv-shopee-58268220530';
update public.products set image_url = 'https://down-br.img.susercontent.com/file/bc4ce304d1ed519a1e355e1f2b6836f1'
  where id = 'kr-pv-shopee-13113510574';
update public.products set image_url = 'https://down-br.img.susercontent.com/file/br-11134207-820la-mljampbhv7d2d9'
  where id = 'kr-pv-shopee-58256494313';
update public.products set image_url = 'https://down-br.img.susercontent.com/file/br-11134207-820ly-mny6mdu8n40063'
  where id = 'kr-pv-shopee-51456639872';

-- Mercado Livre (og:image da página social dele, forma -O, conferida visualmente)
update public.products set image_url = 'https://http2.mlstatic.com/D_NQ_NP_775609-MLA117708696729_092026-O.webp'
  where id = 'kr-pv-ml-5249058881';
update public.products set image_url = 'https://http2.mlstatic.com/D_NQ_NP_759678-MLB106209120279_012026-O.webp'
  where id = 'kr-pv-ml-4144744053';
update public.products set image_url = 'https://http2.mlstatic.com/D_NQ_NP_879525-MLA112463905950_062026-O.webp'
  where id = 'kr-pv-ml-4807460385';
update public.products set image_url = 'https://http2.mlstatic.com/D_NQ_NP_777901-MLA99552855068_122025-O.webp'
  where id = 'kr-pv-ml-4512064635';
update public.products set image_url = 'https://http2.mlstatic.com/D_NQ_NP_790838-MLB110222905623_042026-O.webp'
  where id = 'kit-5-acessorios-de-banheiro-3-prateleiras-e-2-suportes-197fb5';

-- TikTok Shop (foto do linkshare do anúncio)
update public.products set image_url = 'https://p16-latam-linkshare-image-sg.tiktokcdn.com/tos-alisg-i-7pdue4nx4k-sg/14ada01590cc49d4f032f38c49d7b65379195dbbd675ee199c179dec6e15fcc9~tplv-7pdue4nx4k-1.png'
  where id = 'kr-pv-tiktok-1735794563216934358';

-- PENDENTES (foto real ainda não localizada — TikTok bloqueia o acesso
-- automatizado com captcha; precisa de navegador logado ou print do anúncio):
-- kr-pv-tiktok-1731361963810326412 (Deo Parfum Natura Ilía Secreto 50 ml)
-- kr-pv-tiktok-1732127838800742393 (Kit 5 calcinhas em renda)
-- kr-pv-tiktok-1731459744545146315 (Regata feminina Duna)
-- kr-pv-tiktok-1734288351645239143 (Calça pantalona)
-- kr-pv-tiktok-1734884693606893257 (Legging Froog)
-- kr-pv-tiktok-1731350467850175545 (Camiseta Insider)
-- kr-pv-tiktok-1732425546643637600 (Body CroquiChic)
-- kr-pv-tiktok-1736158773679523368 (Jogo de lençol 2 ou 3 peças)

-- PRODUTOS DEMONSTRATIVOS com link de afiliado fictício (IDs 123456,
-- MLB12345678, B0C1234567 etc.) — NÃO existe anúncio real, logo não existe
-- foto real. Recomendado DESPUBLICAR (decisão do Kleyton):
-- capa-iphone-pro, organizador-casa-6pecas, combo-cuidados-skin-hair,
-- fone-bluetooth-tws, garrafa-termica-stanley-1l, kit-ferramentas-128,
-- lampada-led-inteligente, tenis-corrida-leve, serum-vitamina-c,
-- brinquedo-educativo-bebe
-- update public.products set published = false where id in
-- ('capa-iphone-pro','organizador-casa-6pecas','combo-cuidados-skin-hair',
--  'fone-bluetooth-tws','garrafa-termica-stanley-1l','kit-ferramentas-128',
--  'lampada-led-inteligente','tenis-corrida-leve','serum-vitamina-c',
--  'brinquedo-educativo-bebe');
