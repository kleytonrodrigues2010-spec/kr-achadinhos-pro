-- Seed dos 10 produtos reais (cadastrados em 10/12/2026). Rode DEPOIS da migration.
-- Preços em centavos. Comissões por venda confirmadas: lâmpada R$ 8,90,
-- esmaltes R$ 3,19, camiseta R$ 3,30. Elas NÃO são inseridas em commissions,
-- porque aquela tabela é só para comissões realmente recebidas/lançadas.
-- Links do TikTok Shop vencem em 100 dias: 20/03/2027.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('smart-luminaria-led-sensor-movimento', 'Smart Luminária Inteligente Ultra LED com sensor de movimento', 'casa', 'shopee', 1900, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-m6fjgetxxgds39', 'https://s.shopee.com.br/6fjQ79dhOH', '2026-12-10T00:00:00-03:00', null, null, false, false, true),
  ('lampada-noturna-led-sensor-usb', 'Lâmpada noturna LED com sensor de movimento sem fio USB recarregável', 'casa', 'tiktok-shop', 8900, '', '[]'::jsonb, '[]'::jsonb, null, 'https://www.tiktok.com/view/product/1735033729310623656', '2026-12-10T00:00:00-03:00', '2027-03-20T00:00:00-03:00', null, false, false, true),
  ('kit-esmaltes-mais-vendidos-risque', 'Kit Esmaltes Mais Vendidos Risqué', 'beleza', 'tiktok-shop', 3190, '', '[]'::jsonb, '[]'::jsonb, 'https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/1a2ce61b55c947b481a824f9bd7495fe~tplv-aphluv4xwc-resize-jpeg:800:800.jpeg', 'https://vt.tiktok.com/ZS95WhdL42t7T-9As2b/', '2026-12-10T00:00:00-03:00', '2027-03-20T00:00:00-03:00', null, false, false, true),
  ('perfumes-brand-collection-25ml', 'Perfumes Brand Collection 25 ml', 'beleza', 'tiktok-shop', 5512, '', '[]'::jsonb, '[]'::jsonb, 'https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/92baee5acda7419b818ca155368b0915~tplv-aphluv4xwc-resize-jpeg:800:800.jpeg', 'https://vt.tiktok.com/ZS95Wh8sUKaSD-nkWnc/', '2026-12-10T00:00:00-03:00', '2027-03-20T00:00:00-03:00', null, false, false, true),
  ('kit-decant-os-mais-vendidos', 'KIT DECANT - OS MAIS VENDIDOS', 'beleza', 'tiktok-shop', 10000, '', '[]'::jsonb, '[]'::jsonb, 'https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/6e5486f5e30844ee941bb5ccacede15f~tplv-aphluv4xwc-resize-jpeg:800:800.jpeg', 'https://vt.tiktok.com/ZS95WhYP5cL4n-ZoGHG/', '2026-12-10T00:00:00-03:00', '2027-03-20T00:00:00-03:00', null, false, false, true),
  ('camiseta-cantor-belo-meme', 'Camiseta Cantor Belo Meme', 'moda', 'tiktok-shop', 3299, '', '[]'::jsonb, '[]'::jsonb, 'https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/9a7c0d1c76f5408185815bb7f1c8e2fb~tplv-aphluv4xwc-resize-jpeg:800:800.jpeg', 'https://vt.tiktok.com/ZS95Whk8KQ3PB-ePH7z/', '2026-12-10T00:00:00-03:00', '2027-03-20T00:00:00-03:00', null, false, true, true),
  ('parafusadeira-furadeira-25v-nakasaki', 'Parafusadeira Furadeira 25V Nakasaki Kit com Maleta', 'ferramentas', 'shopee', 9120, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820m5-mv3iib53t4owb4', 'https://s.shopee.com.br/8AYKfdoAy5', '2026-12-10T00:00:00-03:00', null, null, false, false, true),
  ('tamanco-feminino-flatform-gigil', 'Tamanco Feminino Flatform GiGiL', 'moda', 'shopee', 7132, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-mdm5eeq08fcp4b', 'https://s.shopee.com.br/BW39Mm8eM', '2026-12-10T00:00:00-03:00', null, null, false, false, true),
  ('cortina-led-fada-300-leds-usb', 'Cortina de LED Fada 300 LEDs 3m x 3m USB', 'casa', 'shopee', 2690, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820lt-mrgksh5fvchz8d', 'https://s.shopee.com.br/907Rg5BBvQ', '2026-12-10T00:00:00-03:00', null, null, false, true, true),
  ('fone-ouvido-sem-fio-bluetooth-pop-up', 'Fone de Ouvido Sem Fio Bluetooth Pop-Up', 'tecnologia', 'shopee', 4289, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-7rfgq-m4f5wr636fsz75', 'https://s.shopee.com.br/6VQ6htsC9m', '2026-12-10T00:00:00-03:00', null, null, false, true, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- 7 produtos Mercado Livre cadastrados em 14/12/2026 (links meli.la do Kleyton).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('bolsa-carteira-feminina-selten-17tt9sb', 'Bolsa E Carteira Feminina Media Lateral E Transversal Acambamento Dos Ferragens Ouro Cor Preto Desenho Do Tecido Lisa', 'moda', 'mercado-livre', 6789, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_937407-MLA99448808650_112025-O.webp', 'https://meli.la/17tt9SB', '2026-12-14T00:00:00-03:00', null, null, false, false, true),
  ('kit-4-pecas-roupa-infantil-menino-2yvnbtt', 'Kit 4 Peças 2 Conjuntos Roupa Infantil Menino Verão Sortido Multicolorido 8', 'moda', 'mercado-livre', 4890, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_642891-MLB108484980062_032026-O.webp', 'https://meli.la/2YvNBtt', '2026-12-14T00:00:00-03:00', null, null, false, false, true),
  ('gloss-fran-liphoney-mel-2a7pdtc', 'Gloss Fran By Franciny Ehlke Liphoney Mel Liphoney-mel', 'beleza', 'mercado-livre', 1901, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_Q_NP_2X_728297-MLB119201029462_112026-P.webp', 'https://meli.la/2a7PdtC', '2026-12-14T00:00:00-03:00', null, null, false, false, true),
  ('lampada-camping-lampiao-led-1y5t5kt', 'Lâmpada Camping Lampião Led Potente Recarregável Acampamento Branco 127/220v', 'casa', 'mercado-livre', 3476, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_Q_NP_2X_896688-MLB116296072841_082026-P.webp', 'https://meli.la/1y5T5kt', '2026-12-14T00:00:00-03:00', null, null, false, false, true),
  ('kit-parafusadeira-furadeira-brushless-1vkh4hq', 'Kit Parafusadeira Furadeira Brushless De Impacto Sem Escova', 'ferramentas', 'mercado-livre', 33949, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_920421-MLB118407290842_102026-O.webp', 'https://meli.la/1VKh4HQ', '2026-12-14T00:00:00-03:00', null, null, false, false, true),
  ('conjunto-feminino-academia-short-saia-2rprfvl', 'Conjunto Feminino Academia Short Saia Com Top Sustentação', 'academia', 'mercado-livre', 4799, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_927072-MLB113004026118_072026-O-conjunto-feminino-academia-short-saia-com-top-sustentaco.webp', 'https://meli.la/2RprFVL', '2026-12-14T00:00:00-03:00', null, null, false, false, true),
  ('adaptador-tomada-two-lef-20a-10a-2hbianf', 'Adaptador de Tomada Two Lef 20A para 10A com 3 Pinos, Bivolt e Cabo de 90 Graus', 'casa', 'mercado-livre', 2629, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_602005-MLA117482500837_092026-O.webp', 'https://meli.la/2hbiAnf', '2026-12-14T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url, published = excluded.published, updated_at = now();

-- 4 produtos TikTok Shop cadastrados em 15/12/2026 (links vt.tiktok.com do Kleyton; vencem em 100 dias: 24/03/2027).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('ventilador-teto-luz-controle-remoto-ovqiv', 'Ventilador Teto Com Luz 80W/60W 120W Integrada Silencioso Branco 6 Pás Com Controle Remoto', 'casa', 'tiktok-shop', 6199, '', '[]'::jsonb, '[]'::jsonb, 'https://p16-latam-linkshare-image-sg.tiktokcdn.com/tos-alisg-i-7pdue4nx4k-sg/240ef4afa99a68dc699830bff44da0dce6fbd5a05fe3464b0d54168e3e662a10-1797236449~tplv-7pdue4nx4k-1.png', 'https://vt.tiktok.com/ZS9aYL4mMe3k3-Ovqiv/', '2026-12-14T00:00:00-03:00', '2027-03-24T00:00:00-03:00', null, false, false, true),
  ('copo-termico-360ml-monster-8szqd', 'Copo Térmico 360ml Com Tampa Energético Monster Unissex Bebida', 'cozinha', 'tiktok-shop', 4090, '', '[]'::jsonb, '[]'::jsonb, 'https://p16-latam-linkshare-image-sg.tiktokcdn.com/tos-alisg-i-7pdue4nx4k-sg/b418cd6e674e754435dc2954f00f78781a4701616c5554c34d2bfb50bb933a4a~tplv-7pdue4nx4k-1.png', 'https://vt.tiktok.com/ZS9aYLnbMs7C2-8SzQd/', '2026-12-14T00:00:00-03:00', '2027-03-24T00:00:00-03:00', null, false, true, true),
  ('copo-porta-lata-monster-3d-5swlh', 'COPO PORTA LATA MONSTER 3D PERSONALIZADO COM CHAVEIRO E TAMPA', 'cozinha', 'tiktok-shop', 4997, '', '[]'::jsonb, '[]'::jsonb, 'https://p16-latam-linkshare-image-sg.tiktokcdn.com/tos-alisg-i-7pdue4nx4k-sg/460e6922d87852dbdb504215c9d2155c327ef2c27c7b05abc74752689bf2b2fd~tplv-7pdue4nx4k-1.png', 'https://vt.tiktok.com/ZS9aYLctwGUue-5swLH/', '2026-12-14T00:00:00-03:00', '2027-03-24T00:00:00-03:00', null, false, false, true),
  ('monster-copo-porta-lata-473ml-cc0ne', 'Monster Copo Porta Lata 473ml com Alça Tampa e chaveiro Abridor', 'cozinha', 'tiktok-shop', 7990, '', '[]'::jsonb, '[]'::jsonb, 'https://p16-latam-linkshare-image-sg.tiktokcdn.com/tos-alisg-i-7pdue4nx4k-sg/05fd92c6744f7fd5edb1d88c54df99972cd73d3e5ea182afc7cc4a7a5da4a30c~tplv-7pdue4nx4k-1.png', 'https://vt.tiktok.com/ZS9aYNdGnHNYV-Cc0Ne/', '2026-12-14T00:00:00-03:00', '2027-03-24T00:00:00-03:00', null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();


-- 2 produtos Shopee cadastrados em 15/12/2026 (links s.shopee.com.br do Kleyton; foto real pendente, capa ilustrativa no site).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('macaquinho-shopee-9pgfwqkteo', 'Macaquinho', 'moda', 'shopee', 4890, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820lv-mth2f7uwg3yb35', 'https://s.shopee.com.br/9pgfWQkteO', '2026-12-15T00:00:00-03:00', null, null, false, false, true),
  ('macaquinho-shopee-8po8kdih3w', 'Macaquinho', 'moda', 'shopee', 4890, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820m8-mvubvkbb8hz784', 'https://s.shopee.com.br/8po8KdIh3w', '2026-12-15T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();


-- Mais 3 produtos Shopee cadastrados em 15/12/2026 (links do Kleyton; foto real pendente).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('macaquinho-shopee-50bpld0vvf', 'Macaquinho', 'moda', 'shopee', 4890, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820lu-msct6nyc2ghwe4', 'https://s.shopee.com.br/50bPld0vvF', '2026-12-15T00:00:00-03:00', null, null, false, false, true),
  ('macaquinho-shopee-9fnfkfqq2v', 'Macaquinho', 'moda', 'shopee', 3990, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820m5-mv6i0f8ydfy9a9', 'https://s.shopee.com.br/9fNFKFQq2v', '2026-12-15T00:00:00-03:00', null, null, false, false, true),
  ('kit-shorts-shopee-6vqdytbc3h', 'Kit Shorts', 'moda', 'shopee', 5689, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-81z1k-mfeu2yv3lz4759', 'https://s.shopee.com.br/6VQDYTbc3H', '2026-12-15T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();


-- Mais 10 produtos Shopee cadastrados em 17/12/2026 (links gerados no painel de afiliados do Kleyton;
-- foto real só onde confirmada, os demais usam capa ilustrativa KR no site).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('lencol-400-fios-shopee-9v3sykwh8h', 'Jogo de Lençol 400 Fios', 'casa', 'shopee', 3498, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820lo-mqs1qd5ozoqqe5', 'https://s.shopee.com.br/9V3syKwH8h', '2026-12-17T00:00:00-03:00', null, null, false, false, true),
  ('percarbonato-calisul-1kg-shopee-6fjhbanroy', 'Percarbonato CaliSul 1kg', 'casa', 'shopee', 2899, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820lf-mtpd95oj8lxc3a', 'https://s.shopee.com.br/6fjhbANROY', '2026-12-17T00:00:00-03:00', null, null, false, false, true),
  ('kit-elseve-oleo-extraordinario-shopee-1bol37cjad', 'Kit Elseve Óleo Extraordinário', 'beleza', 'shopee', 8999, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-lum2wtj3saxxd3', 'https://s.shopee.com.br/1BOl37CJAD', '2026-12-17T00:00:00-03:00', null, null, false, false, true),
  ('fita-nanogel-5m-shopee-2qwz2ditin', 'Fita NanoGel 5m', 'casa', 'shopee', 1999, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820mg-mudzudhl6g3mf8', 'https://s.shopee.com.br/2qWz2DitIN', '2026-12-17T00:00:00-03:00', null, null, false, false, true),
  ('power-bank-magnetico-basike-10000mah-shopee-3ltfdb02ra', 'Power Bank Magnético Basike 10000mAh', 'tecnologia', 'shopee', 16900, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820la-mmi929jlyio0eb', 'https://s.shopee.com.br/3LTFdBO2Ra', '2026-12-17T00:00:00-03:00', null, null, false, false, true),
  ('potes-hermeticos-vidro-640ml-shopee-4fyddfvpoc', 'Potes Herméticos de Vidro 640ml', 'cozinha', 'shopee', 6866, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820m9-mpnr0pvir2m8ab', 'https://s.shopee.com.br/4fydDfvPOc', '2026-12-17T00:00:00-03:00', null, null, false, false, true),
  ('escova-secadora-britania-bec07r-shopee-907cnh02hh', 'Escova Secadora Britânia BEC07R', 'beleza', 'shopee', 17800, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-ly2l2mrpjuky4b', 'https://s.shopee.com.br/907cNh02hH', '2026-12-17T00:00:00-03:00', null, null, false, false, true),
  ('escova-limpeza-eletrica-9em1-shopee-4llmpackq9', 'Escova de Limpeza Elétrica 9 em 1', 'casa', 'shopee', 6999, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-81z1k-me0xflsmfpc077', 'https://s.shopee.com.br/4LLmpACKq9', '2026-12-17T00:00:00-03:00', null, null, false, false, true),
  ('garrafa-termica-inox-1l-soprano-shopee-9pgjnnbigv', 'Garrafa Térmica Inox 1L Soprano', 'cozinha', 'shopee', 7990, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820lq-mswtj8osaxhg53', 'https://s.shopee.com.br/9pgjNNbIgV', '2026-12-17T00:00:00-03:00', null, null, false, false, true),
  ('omeleteira-eletrica-dupla-agratto-shopee-115krcpiir', 'Omeleteira Elétrica Dupla Agratto', 'cozinha', 'shopee', 11372, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820m4-mogtcqydzq4j8c', 'https://s.shopee.com.br/115KrCpIiR', '2026-12-17T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();


-- Sofá Cama Flowin (Shopee, 17/12/2026): produto de ticket alto escolhido para Shopee Vídeo.
-- Comissão exibida no painel é apenas potencial (Shopee Vídeo estimada R$ 217,62; total R$ 334,80) — não lançada como venda.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('sofa-cama-flowin-shopee-5fraq39tzl', 'Sofá Cama Flowin com Encosto e Apoio - Cotele', 'casa', 'shopee', 334800, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-8258p-mw1rwf7052j505', 'https://s.shopee.com.br/5frAQ39TzL', '2026-12-17T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();


-- Powerbank Baseus EnerFill FM11 (Shopee, 17/12/2026): link de afiliado enviado pelo Kleyton,
-- foto real do anúncio (Baseus Oficial, Shopee Mall). Preço conferido na página em 17/12/2026.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('powerbank-baseus-enerfill-fm11-10000mah-shopee-5lekvqxkzw', 'Powerbank Baseus EnerFill FM11 10000mAh 22.5W Magnético', 'tecnologia', 'shopee', 25990, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820ll-mo6hewu3puyp11', 'https://s.shopee.com.br/5LEKVQXkZW', '2026-12-17T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();


-- 3 produtos Shopee de comissão extra alta + baixa concorrência (18/12/2026):
-- escolhidos no painel de afiliados pelo critério comissão extra + poucas vendas
-- (kit pentes extra 63%, body splash extra 60%, porta-escova extra 63%).
-- Comissão é potencial do painel — NÃO lançada como venda. Páginas da Shopee
-- bloquearam a leitura da foto real; entram com capa ilustrativa KR (image_url null)
-- até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('kit-pente-escova-reta-jacare-shopee-akd0tcvmgd', 'Kit 240, 180, 150 ou 120 Pente Escova Reta Jacaré, Ideal Para Revenda, Cabeleireiro', 'beleza', 'shopee', 19990, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820l5-mnybr7qssvsy0e', 'https://s.shopee.com.br/AKd0tCvmGd', '2026-12-18T00:00:00-03:00', null, null, false, false, true),
  ('body-splash-sweet-reign-golden-grace-shopee-4qi4l6yieh', 'Body Splash Sweet Reign – Golden & Grace - Body Splash Feminino - 200ML', 'beleza', 'shopee', 4990, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820l5-msj00psbaneu91', 'https://s.shopee.com.br/4qI4L6yiEH', '2026-12-18T00:00:00-03:00', null, null, false, false, true),
  ('kit-30-porta-escova-de-dente-portatil-shopee-5qabwxcplg', 'Kit 30 Porta Escova de Dente Portátil – Capa Plástica Higiênica para Escovas, Viagens e Academia', 'beleza', 'shopee', 2790, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820li-mo4d5u7g8wsi5a', 'https://s.shopee.com.br/5qAbWxcplg', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();


-- O Boticário Clash Extreme (18/12/2026): link enviado pelo Kleyton, produto da
-- loja FELD PRESENTES. Preço R$ 172,48 (R$ 163,86 no Pix). Comissão do painel:
-- extra 5%; total por canal: Lives 10% (≈ R$ 17,25), social 8% (≈ R$ 13,80),
-- Vídeo 6,5% (≈ R$ 11,21). Comissão é potencial do painel — NÃO lançada como
-- venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('boticario-clash-extreme-desodorante-colonia-100ml-shopee-8funuoek4r', 'O Boticário Clash Extreme Desodorante Colônia 100ml', 'beleza', 'shopee', 17248, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-825b3-munzpwr9t7gk1b', 'https://s.shopee.com.br/8fUnUOeK4R', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();


-- Conjunto de ferramentas Bomvink (18/12/2026): link enviado pelo Kleyton,
-- produto da loja 3K.Vendas. Preço de referência R$ 90,99 (Kit 3 sai a
-- R$ 84,72 no Pix com cupom; kits variam de R$ 104 a R$ 166). Comissão do
-- painel: SEM extra; total por canal: Lives 5% (≈ R$ 4,55), social 3%
-- (≈ R$ 2,73), Vídeo 1,5% (≈ R$ 1,36), calculada sobre R$ 90,99. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura
-- da foto real; entra com capa ilustrativa KR (image_url null) até o Kleyton
-- enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('conjunto-ferramentas-aperto-bomvink-shopee-w95lubsqg', 'Conjunto Ferramentas De Aperto Chaves Alicates Pressão Grifo Martelo', 'ferramentas', 'shopee', 9099, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820m3-mtjzuu6szdoi63', 'https://s.shopee.com.br/W95lUBSQg', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();


-- Kit Carregador USB-C 140W (18/12/2026): link enviado pelo Kleyton, produto
-- da loja EletroTop Store. Preço R$ 43,99 (de R$ 89,00, −51%; cores fixas
-- R$ 45,99). Comissão do painel: extra 1%; total por canal: Lives 6%
-- (≈ R$ 2,64), social 4% (≈ R$ 1,76), Vídeo 2,5% (≈ R$ 1,10). Comissão é
-- potencial do painel — NÃO lançada como venda. Foto real principal
-- confirmada na página do produto (image_url direta da Shopee).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('kit-carregador-usb-c-140w-shopee-8vbnjdsevi', 'Kit Carregador USB-C 140W com Cabo, Proteção de Bateria, Desligamento Físico e Ejeção Automática', 'tecnologia', 'shopee', 4399, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-8258c-muj0xhgqtnuo13', 'https://s.shopee.com.br/8VBNJdSEVi', '2026-12-18T00:00:00-03:00', null, null, false, true, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Tablet Lenovo Idea Tab com Capa Teclado e Caneta 8GB RAM 128GB 11 Android 15 MediaTek Dimensity 6300 Wi-Fi (18/12/2026): link de afiliado gerado no painel
-- do Kleyton, produto da loja Magalu. Comissão do painel: extra 1%; Vídeo total 2,5% (≈ R$ 44,23). Comissão é
-- potencial do painel — NÃO lançada como venda. Foto real principal confirmada (image_url direta da Shopee, vinda
-- do link compartilhado pelo Kleyton).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('tablet-lenovo-idea-tab-capa-teclado-caneta-8gb-128gb-shopee-5lelzslxnh', 'Tablet Lenovo Idea Tab com Capa Teclado e Caneta 8GB RAM 128GB 11 Android 15 MediaTek Dimensity 6300 Wi-Fi', 'tecnologia', 'shopee', 176900, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-8259z-mu23ic9vvmrp3d', 'https://s.shopee.com.br/5LELZSlxnH', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Lavadora de Alta Pressão 1400W 1500PSI WL-1820 127V Cinza e Amarela WAP (18/12/2026): link de afiliado gerado no painel
-- do Kleyton, produto da loja Deend. Comissão do painel: extra 4%; Vídeo total 5,5% (≈ R$ 21,34). Comissão é
-- potencial do painel — NÃO lançada como venda. Foto real principal confirmada (image_url direta da Shopee, vinda
-- do link compartilhado pelo Kleyton).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('lavadora-alta-pressao-wap-wl-1820-1400w-shopee-6ansz432l0', 'Lavadora de Alta Pressão 1400W 1500PSI WL-1820 127V Cinza e Amarela WAP', 'ferramentas', 'shopee', 38801, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-825b9-mto6hx8k8g78db', 'https://s.shopee.com.br/6AnSZ432L0', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Agenda 2027 Diária Capa Dura Datada Solid Glitter Brilho Elegante (18/12/2026): link de afiliado gerado no painel
-- do Kleyton, produto da loja ISCOOL OFICIAL. Comissão do painel: SEM extra; Vídeo total 1,5% (≈ R$ 1,03). Comissão é
-- potencial do painel — NÃO lançada como venda. Foto real principal confirmada (image_url direta da Shopee, vinda
-- do link compartilhado pelo Kleyton).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('agenda-2027-diaria-capa-dura-solid-glitter-shopee-w95ogj3gw', 'Agenda 2027 Diária Capa Dura Datada Solid Glitter Brilho Elegante', 'papelaria', 'shopee', 6890, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820lv-mp7ztmoeld6uc4', 'https://s.shopee.com.br/W95ogJ3gW', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Cooktop Itatiaia Essencial 5 Bocas Preto Bivolt 127V/220V com Acendimento Automático (18/12/2026): link de afiliado gerado no painel
-- do Kleyton, produto da loja BESTBYBRASILGOLD. Comissão do painel: extra 1%; Vídeo total 4% (≈ R$ 16,41). Comissão é
-- potencial do painel — NÃO lançada como venda. Foto real principal confirmada (image_url direta da Shopee, vinda
-- do link compartilhado pelo Kleyton).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('cooktop-itatiaia-essencial-5-bocas-preto-shopee-1cpdmueka', 'Cooktop Itatiaia Essencial 5 Bocas Preto Bivolt 127V/220V com Acendimento Automático', 'cozinha', 'shopee', 41016, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-m9aj2vda8dmqe3', 'https://s.shopee.com.br/1CpDmuEkA', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Body Splash Feminino Árabe Ayra 100ml Primacial Perfume Floral (18/12/2026): link de afiliado gerado no painel
-- do Kleyton, produto da loja Primacial. Comissão do painel: extra até 30,25%; Vídeo total 33,25% (≈ R$ 5,89). Comissão é
-- potencial do painel — NÃO lançada como venda. Foto real principal confirmada (image_url direta da Shopee, vinda
-- do link compartilhado pelo Kleyton).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('body-splash-feminino-arabe-ayra-100ml-shopee-115mpdgkgi', 'Body Splash Feminino Árabe Ayra 100ml Primacial Perfume Floral', 'beleza', 'shopee', 1770, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820m1-mukoqlfdn280c5', 'https://s.shopee.com.br/115MPdgkGI', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Macacão Longo Plus Size Zero Transparência Fitness Premium Feminino Academia Treino Bojo Removível (18/12/2026): link de afiliado gerado no painel
-- do Kleyton, produto da loja Femmy.Oficial. Comissão do painel: extra 6,5%; Vídeo total 9,5% (≈ R$ 6,65). Comissão é
-- potencial do painel — NÃO lançada como venda. Foto real principal confirmada (image_url direta da Shopee, vinda
-- do link compartilhado pelo Kleyton).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('macacao-longo-plus-size-fitness-premium-shopee-3qpxmrjecj', 'Macacão Longo Plus Size Zero Transparência Fitness Premium Feminino Academia Treino Bojo Removível', 'academia', 'shopee', 6999, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-maobnky2tgxlb5', 'https://s.shopee.com.br/3qPXmrjEcj', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Eudora Club 6 Voyage Deo Colônia Masculino 95ml (18/12/2026): link de afiliado gerado no painel
-- do Kleyton, produto da loja Sieno. Comissão do painel: SEM extra; Vídeo total 1,5% (≈ R$ 1,75). Comissão é
-- potencial do painel — NÃO lançada como venda. Foto real principal confirmada (image_url direta da Shopee, vinda
-- do link compartilhado pelo Kleyton).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('eudora-club-6-voyage-deo-colonia-95ml-shopee-70mzyhjpzh', 'Eudora Club 6 Voyage Deo Colônia Masculino 95ml', 'beleza', 'shopee', 11699, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-lo5lh01shlm199', 'https://s.shopee.com.br/70MZYhjpzH', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Bauleto Traseiro Moto Alumínio Roncar Top Case 56 Litros Universal (18/12/2026): link de afiliado gerado no painel
-- do Kleyton, produto da loja Master_Racing. Comissão do painel: extra 16%; Vídeo ≈ R$ 301,00 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('bauleto-roncar-top-case-56l-aluminio-shopee-4fyemdxend', 'Bauleto Traseiro Moto Alumínio Roncar Top Case 56 Litros Universal', 'automotivo', 'shopee', 172000, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-m2sc6fqxjwgj21', 'https://s.shopee.com.br/4fyemDXEnd', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Baú Universal de Alumínio para Motos 45 Litros Removível Honda Yamaha BMW Kawasaki Branco (18/12/2026): link de afiliado gerado no painel
-- do Kleyton, produto da loja AFT MOTO PEÇAS. Comissão do painel: extra 16,77%; Vídeo ≈ R$ 294,12 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('bau-aluminio-motos-45l-branco-aft-shopee-1cpdekghq', 'Baú Universal de Alumínio para Motos 45 Litros Removível Honda Yamaha BMW Kawasaki Branco', 'automotivo', 'shopee', 160983, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820mg-ms4hw50qwsucf5', 'https://s.shopee.com.br/1CpDekGhq', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Baú Bauleto de Alumínio para Motos 45 Litros Honda Yamaha BMW Kawasaki Preto (18/12/2026): link de afiliado gerado no painel
-- do Kleyton, produto da loja AFT MOTO PEÇAS. Comissão do painel: extra 16,77%; Vídeo ≈ R$ 293,27 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('bau-aluminio-motos-45l-preto-aft-shopee-5frby5sd6z', 'Baú Bauleto de Alumínio para Motos 45 Litros Honda Yamaha BMW Kawasaki Preto', 'automotivo', 'shopee', 160519, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820l6-ms5p6voq87wn56', 'https://s.shopee.com.br/5frBy5SD6z', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Baú Moto GP Tech Traseiro Alumínio Polido 65 Litros Universal (18/12/2026): link de afiliado gerado no painel
-- do Kleyton, produto da loja GP TECH. Comissão do painel: extra 20%; Vídeo ≈ R$ 279,29 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('bau-gp-tech-aluminio-polido-65l-shopee-9kkukqebyk', 'Baú Moto GP Tech Traseiro Alumínio Polido 65 Litros Universal', 'automotivo', 'shopee', 129900, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-81zu7-mmueiq18xzwg06', 'https://s.shopee.com.br/9KkUKqEByk', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Baú Moto GP Tech Traseiro Alumínio Preto 65 Litros Universal (18/12/2026): link de afiliado gerado no painel
-- do Kleyton, produto da loja GP TECH. Comissão do painel: extra 20%; Vídeo ≈ R$ 257,79 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('bau-gp-tech-aluminio-preto-65l-shopee-1bombqnpmu', 'Baú Moto GP Tech Traseiro Alumínio Preto 65 Litros Universal', 'automotivo', 'shopee', 119900, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-8260j-mkxx7rry9o1z17', 'https://s.shopee.com.br/1BOmbqnPmU', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Baú Moto GP Tech Traseiro Alumínio 45 Litros Universal (18/12/2026): link de afiliado gerado no painel
-- do Kleyton, produto da loja GP TECH. Comissão do painel: extra 20%; Vídeo ≈ R$ 247,25 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('bau-gp-tech-aluminio-45l-shopee-7fcgloocgm', 'Baú Moto GP Tech Traseiro Alumínio 45 Litros Universal', 'automotivo', 'shopee', 114999, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-81zu3-mmktoj3q6f41e3', 'https://s.shopee.com.br/7fcGLoOCGm', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Baú Moto GP Tech Traseiro Alumínio Polido 45 Litros Universal (18/12/2026): link de afiliado gerado no painel
-- do Kleyton, produto da loja GP TECH. Comissão do painel: extra 20%; Vídeo ≈ R$ 214,98 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('bau-gp-tech-aluminio-polido-45l-shopee-lpfcm2uw6', 'Baú Moto GP Tech Traseiro Alumínio Polido 45 Litros Universal', 'automotivo', 'shopee', 99990, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-825zl-mky8mjeiwdty15', 'https://s.shopee.com.br/LpfcM2Uw6', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Aro Roda (Par) Moto CG 125 Today Titan 95/99 + Kit Rolamento (18/12/2026): link de afiliado gerado no painel
-- do Kleyton, produto da loja ky Moto Parts. Comissão do painel: extra 20%; Vídeo ≈ R$ 125,56 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('aro-roda-par-cg-125-titan-rolamento-shopee-1gl3cp1pwm', 'Aro Roda (Par) Moto CG 125 Today Titan 95/99 + Kit Rolamento', 'automotivo', 'shopee', 58399, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-m0uk9rul54zle3', 'https://s.shopee.com.br/1gL3Cp1pWm', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Fone de Ouvido Bluetooth com Microfone para Capacete de Moto (18/12/2026): link de afiliado gerado no painel
-- do Kleyton, produto da loja XQW ELETRÔNICOS E VARIEDADES. Comissão do painel: extra 20%; Vídeo ≈ R$ 118,68 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('fone-bluetooth-microfone-capacete-moto-shopee-5lelza9svz', 'Fone de Ouvido Bluetooth com Microfone para Capacete de Moto', 'automotivo', 'shopee', 55200, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-m4yo241urr7paf', 'https://s.shopee.com.br/5LELZa9SvZ', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Capacete Moto Feminino EBF Opium Attack Preto Cinza (18/12/2026): link de afiliado gerado no painel
-- do Kleyton, produto da loja CIADAMOTOOFICIAL. Comissão do painel: extra 25%; Vídeo ≈ R$ 92,72 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('capacete-ebf-opium-attack-feminino-shopee-3g67axsxtt', 'Capacete Moto Feminino EBF Opium Attack Preto Cinza', 'automotivo', 'shopee', 34990, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-820mh-mnlfnr8wd2x1f2', 'https://s.shopee.com.br/3g67aXSXLt', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Tênis Vizzano Feminino Casual (18/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja Point Break Plus. Comissão do painel: extra 32%; Vídeo ≈ R$ 63,62 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('tenis-vizzano-feminino-casual-shopee-auwrkvoiir', 'Tênis Vizzano Feminino Casual', 'moda', 'shopee', 18990, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-lw8pz49owjat8b', 'https://s.shopee.com.br/AUwRkVOiIR', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Vestido 3 Marias Longo c/ Cinto (18/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja Yudis Modas. Comissão do painel: extra 56%; Vídeo ≈ R$ 60,38 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('vestido-3-marias-longo-cinto-shopee-3qpxohnhio', 'Vestido 3 Marias Longo c/ Cinto', 'moda', 'shopee', 10500, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-7reos-m1x3xtva5buwda', 'https://s.shopee.com.br/3qPXoHnHiO', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Tênis Modare Sneaker Feminino Conforto (18/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja NewShoes Ecommerce. Comissão do painel: extra 35%; Vídeo ≈ R$ 60,06 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('tenis-modare-sneaker-feminino-conforto-shopee-2qx0cqiiaj', 'Tênis Modare Sneaker Feminino Conforto', 'moda', 'shopee', 16454, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820m9-mn5xile7b01u62', 'https://s.shopee.com.br/2qX0cQIIaJ', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Vestido Ombro Único (18/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja Cabide Encantadu. Comissão do painel: extra 40%; Vídeo ≈ R$ 56,86 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('vestido-ombro-unico-shopee-3qpxoj8ojn', 'Vestido Ombro Único', 'moda', 'shopee', 13700, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-7rff4-m966dtr3awmf92', 'https://s.shopee.com.br/3qPXoJ8oJn', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Combo 2 Vestidos Femininos (18/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja Vicio Fatal Oficial. Comissão do painel: extra 35%; Vídeo ≈ R$ 54,75 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('combo-2-vestidos-femininos-shopee-6vqizdkayt', 'Combo 2 Vestidos Femininos', 'moda', 'shopee', 15000, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-81z1k-mflgicczwef955', 'https://s.shopee.com.br/6VQIzDKaYt', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Vestido Longo Florido Babado (18/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja Yudis Modas. Comissão do painel: extra 56%; Vídeo ≈ R$ 53,56 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('vestido-longo-florido-babado-shopee-7viqb1zeix', 'Vestido Longo Florido Babado', 'moda', 'shopee', 9315, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-m29kz6mt0sp2a6', 'https://s.shopee.com.br/7VIqB1zeix', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Kit 2 Vestidos Midi Manga Princesa (18/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja GOZYNF STORE. Comissão do painel: extra 41%; Vídeo ≈ R$ 50,83 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('kit-2-vestidos-midi-manga-princesa-shopee-20xtcvpoli', 'Kit 2 Vestidos Midi Manga Princesa', 'moda', 'shopee', 11960, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-m7mmwbtsphuc45', 'https://s.shopee.com.br/20xtcvpOLI', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Tênis Ranclafe Eco 09 Nexus Masculino (18/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja Base Urbana. Comissão do painel: extra 47%; Vídeo ≈ R$ 92,15 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('tenis-ranclafe-eco-09-nexus-masculino-shopee-2vuadtd0gm', 'Tênis Ranclafe Eco 09 Nexus Masculino', 'moda', 'shopee', 18999, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820lo-mqxmm3xu1urrb3', 'https://s.shopee.com.br/2VuADtD0gm', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Tênis Ranclafe Eco 11 Orbit Masculino (18/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja Base Urbana. Comissão do painel: extra 47%; Vídeo ≈ R$ 92,10 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('tenis-ranclafe-eco-11-orbit-masculino-shopee-aajblyjqsm', 'Tênis Ranclafe Eco 11 Orbit Masculino', 'moda', 'shopee', 18990, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820lw-mqxmm3xuaa6fc6', 'https://s.shopee.com.br/AAJbLyJQSM', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Camiseta Boston Estampada Algodão (18/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja Latzi. Comissão do painel: extra 45%; Vídeo ≈ R$ 41,80 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('camiseta-boston-estampada-algodao-shopee-50bvcvkk6n', 'Camiseta Boston Estampada Algodão', 'moda', 'shopee', 8990, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-m7yc37hbias10d', 'https://s.shopee.com.br/50bVCVkk6N', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Camiseta Masculina Coqueiros Algodão (18/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja Latzi. Comissão do painel: extra 45%; Vídeo ≈ R$ 41,80 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('camiseta-masculina-coqueiros-algodao-shopee-7afzmwguwq', 'Camiseta Masculina Coqueiros Algodão', 'moda', 'shopee', 8990, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-m7ydx8ej0hzl10', 'https://s.shopee.com.br/7AfzmWgUwQ', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Kit Regata + Bermuda Tactel Masculino (18/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja Latzi. Comissão do painel: extra 45%; Vídeo ≈ R$ 37,16 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('kit-regata-bermuda-tactel-masculino-shopee-4vfebclmca', 'Kit Regata + Bermuda Tactel Masculino', 'moda', 'shopee', 7992, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-81zuo-mko2dvtf15ab4b', 'https://s.shopee.com.br/4VfEbcLmcA', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Camiseta Paris Torre Listras Algodão (18/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja Latzi. Comissão do painel: extra 45%; Vídeo ≈ R$ 37,15 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('camiseta-paris-torre-listras-algodao-shopee-5qacc37y5y', 'Camiseta Paris Torre Listras Algodão', 'moda', 'shopee', 7990, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-mbzuxxxbx7s746', 'https://s.shopee.com.br/5qAcC37y5y', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Tênis 9060 Masculino Casual Esportivo (18/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja Luana_Calçados. Comissão do painel: extra 42%; Vídeo ≈ R$ 34,32 por venda. Comissão é
-- potencial do painel — NÃO lançada como venda. A Shopee bloqueou a leitura da foto real; entra com capa ilustrativa
-- KR (image_url null) até o Kleyton enviar a foto/print real.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('tenis-9060-masculino-casual-esportivo-shopee-7pvgzhilgs', 'Tênis 9060 Masculino Casual Esportivo', 'moda', 'shopee', 7890, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-8258b-muummtlpyfica0', 'https://s.shopee.com.br/7pvgZhIlGS', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Garrafa Térmica Gocase Flip Pro 750ml Inox (18/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja cmstoreslz.oficial. Preço no Pix R$ 133,00 (R$ 139,99 em outros meios). Comissão do painel: 5% sem extra — Lives até R$ 7,00 por venda; social 3%. Comissão é
-- potencial do painel — NÃO lançada como venda. Foto real principal confirmada na página do produto.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('garrafa-termica-gocase-flip-pro-750ml-shopee-5lelihozzu', 'Garrafa Térmica Gocase Flip Pro 750ml Inox', 'cozinha', 'shopee', 13300, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134201-820m2-mudznco1byf440', 'https://s.shopee.com.br/5LELiHOzZu', '2026-12-18T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Carregador Veicular 87.5W com LED Turbo Hmaston (19/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja DROP1987. Preço a partir de R$ 29,99 (versões com cabo R$ 36,90), nota 4,8 e 13 vendidos na página. Comissão do painel: extra 5% + Shopee — Lives total R$ 3,00 por venda; social R$ 2,40; Vídeo R$ 1,95. Comissão é
-- potencial do painel — NÃO lançada como venda. Foto real principal confirmada na página do produto.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('carregador-veicular-87-5w-led-turbo-hmaston-shopee-40iyqr6rdr', 'Carregador Veicular 87.5W com LED Turbo 2 Entradas USB e Tipo-C Carregamento Rápido Hmaston', 'automotivo', 'shopee', 2999, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820l7-mwppjmbb43y863', 'https://s.shopee.com.br/40iyqr6RDR', '2026-12-19T00:00:00-03:00', null, null, false, true, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Ventilador de Mesa Electrolux EFD40 (19/12/2026): link de compartilhamento do TikTok Shop enviado pelo Kleyton (conta @kleyton.rodrigues61), produto da Loja Electrolux (oficial). Preço R$ 299,90 com frete grátis na página, nota 4,8 (32 avaliações) e 521 vendidos; 127V ou 220V. Comissão NÃO exibida no painel — fica "a confirmar", nada lançado como venda. Foto real principal extraída do og:image do próprio link de compartilhamento (CDN ibyteimg, sem parâmetros de assinatura). Link do TikTok Shop vence em 100 dias: 29/03/2027. Produto diferente do ventilador de teto já cadastrado (esse é de mesa).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('ventilador-mesa-electrolux-40cm-6-pas-efd40-mt2tv', 'Ventilador de Mesa Electrolux 40cm 6 Pás Efficient DuoForce Air+ Cinza (EFD40)', 'casa', 'tiktok-shop', 29990, '', '[]'::jsonb, '[]'::jsonb, 'https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/eb60a0a5447c4d099d0050f13441ca52~tplv-aphluv4xwc-resize-jpeg:800:800.jpeg', 'https://vt.tiktok.com/ZS9aac6J6H457-Mt2tV/', '2026-12-19T00:00:00-03:00', '2027-03-29T00:00:00-03:00', null, false, true, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Travesseiro Ortopédico Borboleta Cervical (19/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja VelozEletro Stor. Preço R$ 98,80 no Pix com cupom (R$ 112,00 em outros meios; preço original R$ 169,00, desconto de 34% no produto), nota 4,9 e +3 mil vendidos na página. Comissão do painel: sem extra; Shopee Lives 5% (R$ 5,60), social 3% (R$ 3,36), Vídeo 1,5% (R$ 1,68) — potencial do painel, NÃO lançada como venda. Foto real principal confirmada na página do produto. Estrela das Promoções do Dia de 19/12/2026 (produto com vídeo).
-- Promoções do Dia (19/12/2026): deal_of_day marcado também em fone Bluetooth Pop-Up (de R$ 199,00), camiseta Belo meme (de R$ 79,90), cortina de LED fada (de R$ 59,90), kit carregador USB-C 140W (de R$ 89,00), copo térmico Monster (de R$ 79,80), carregador veicular Hmaston e ventilador de mesa Electrolux EFD40 — descontos verificados nos cadastros/páginas, sem inventar valores.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('travesseiro-ortopedico-borboleta-cervical-shopee-4qi5ru6jss', 'Travesseiro Ortopédico formato borboleta Cervical, Alivia Dores na Coluna e Dor de Cabeça', 'casa', 'shopee', 9880, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820ll-mu1hmnh3fvgh7f', 'https://s.shopee.com.br/4qI5rU6jSs', '2026-12-19T00:00:00-03:00', null, null, false, true, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Creatina Monohidratada Pura Refil 1Kg Dark Lab (19/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja Dark Lab Oficial. Preço R$ 87,90 no painel. Comissão do painel: extra 25%; Shopee Lives total R$ 27,25 por venda — potencial do painel, NÃO lançada como venda. Foto real principal extraída do og:image do próprio link de afiliado dele (confirmada pelo og:title do anúncio). Item da leva de academia de 19/12/2026 (os demais 9 itens entram em cadastro paralelo).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('creatina-monohidratada-pura-refil-1kg-dark-lab-shopee-907etfjmib', 'Creatina Monohidratada Pura Refil 1Kg Dark Lab', 'academia', 'shopee', 8790, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820m6-ms0du9lcp7ut42', 'https://s.shopee.com.br/907etFJmIb', '2026-12-19T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Leva Academia (19/12/2026): 9 produtos da Shopee escolhidos pelo Kleyton da lista de 18 itens de academia (critério extra + baixa concorrência); links de afiliado gerados no painel dele. Comissões do painel (potenciais, NÃO lançadas como venda): (1) Kit Whey One + Creatina + Coqueteleira Dark Lab — extra 25%, Lives total R$ 29,97; (2) Kit Treino Funcional Halteres/Barra/Kettlebell BEST JESSY — sem extra, Lives 5% (R$ 9,99); (3) Kit 20 Itens Treino em Casa CeFEO — extra 15%, Lives total R$ 10,90; (4) Tapete de Yoga NBR Linda casa casa — sem extra, Lives 5% (R$ 3,48); (5) Bola Pilates Suíça 55cm Tudo Barato Brasil_ — extra 5%, Lives total R$ 4,99; (6) Halter Emborrachado (UNIDADE) Pet & Fitness — extra ~6%, Lives total R$ 2,49; (7) Kit Aeróbico Giga Fitness — extra 5%, Lives total R$ 9,79; (8) Kit 11 Extensor + Mini Band Monica Fashion — extra 5%, Lives total R$ 2,80; (9) Top Fitness Suplex Fej Matos.store — extra ~4%, Lives total R$ 2,40. Fotos reais principais extraídas do og:image do próprio link de afiliado de cada produto (19/12/2026). O halter é vendido por UNIDADE — nome no site deixa isso claro. A Creatina 1Kg Dark Lab da mesma lista entrou em insert separado acima.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('kit-whey-one-creatina-coqueteleira-fuse-dark-lab-shopee-6vqjtw3u4e', 'Kit Whey Protein One Refil 900g + Creatina Monohidratada Pura 300g Refil + Coqueteleira Fuse 700ml', 'academia', 'shopee', 9990, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820lf-mwkhrlic41dv44', 'https://s.shopee.com.br/6VQJtw3U4e', '2026-12-19T00:00:00-03:00', null, null, false, false, true),
  ('kit-treino-funcional-halteres-barra-kettlebell-shopee-a00c4vhify', 'Kit de Treino Funcional 10/15/20kg Halteres Barra Supino Kettlebell Preto', 'academia', 'shopee', 19989, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820m6-mqbjb99zxl3763', 'https://s.shopee.com.br/A00C4VhiFy', '2026-12-19T00:00:00-03:00', null, null, false, false, true),
  ('kit-20-itens-treino-em-casa-elasticos-shopee-5vxmiifiay', 'Kit 20 Itens Treino em Casa: Elásticos Extensor + Mini Band + Thera Band + Corda De Pular + Guia de Exercícios', 'academia', 'shopee', 5448, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820lt-mlytypzsrzes0e', 'https://s.shopee.com.br/5VXmiIFiAy', '2026-12-19T00:00:00-03:00', null, null, false, false, true),
  ('tapete-yoga-nbr-10mm-bolsa-transporte-shopee-6fjktjb94', 'Tapete de Yoga NBR 10mm 60x180cm Antiderrapante Com Bolsa Transporte', 'academia', 'shopee', 6960, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-8258b-mwjuc9932ia795', 'https://s.shopee.com.br/6fjk6TjB94', '2026-12-19T00:00:00-03:00', null, null, false, false, true),
  ('bola-pilates-suica-55cm-bomba-shopee-1lidkigcek', 'Bola Pilates Suíça 55cm Antiestouro com Bomba Yoga Gym Ball', 'academia', 'shopee', 4990, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820lj-mv39snoxkao245', 'https://s.shopee.com.br/1LiDkigcEK', '2026-12-19T00:00:00-03:00', null, null, false, false, true),
  ('halter-emborrachado-ferro-fundido-unidade-shopee-9kkvhuwxk8', 'Halter Emborrachado Ferro Fundido 1kg 2kg 3kg 4kg 5kg (vendido por unidade)', 'academia', 'shopee', 2190, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-ma1yzsqb5jiae9', 'https://s.shopee.com.br/9KkVHUWXk8', '2026-12-19T00:00:00-03:00', null, null, false, false, true),
  ('kit-aerobico-caneleira-halter-colchonete-shopee-8ayxtomdty', 'Kit Aeróbico em Casa Caneleira 1kg Halter 1kg Colchonete Treino Funcional', 'academia', 'shopee', 9790, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820mg-mvc5x9rszj7md6', 'https://s.shopee.com.br/8AYXtOMdty', '2026-12-19T00:00:00-03:00', null, null, false, false, true),
  ('kit-11-extensor-elastico-mini-band-shopee-3lti8imalb', 'Kit 11 Extensor Elastico Treino Em Casa + Kit 5 Mini Band', 'academia', 'shopee', 2795, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-7rd6l-lvdbfalu620h49', 'https://s.shopee.com.br/3LTI8iMalb', '2026-12-19T00:00:00-03:00', null, null, false, false, true),
  ('top-academia-sustentacao-fitness-suplex-shopee-akd2tclssus', 'Top academia sustentação top fitness feminino suplex', 'academia', 'shopee', 2599, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820m6-mp16w9n4ebyd5a', 'https://s.shopee.com.br/AKd2TcLSuS', '2026-12-19T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Organizador de Carro Banco Traseiro (19/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja LAIKA SHOP. Preço R$ 42,99 (faixa de R$ 42,99 a R$ 52,99 por variação); preço original R$ 89,99 confirmado no anúncio/painel, desconto de 52% — entra nas Promoções do Dia. Nota 4,6 e 81 vendas na página. Comissão do painel: sem extra; Shopee Lives 5% (R$ 2,15), social 3% (R$ 1,29), Vídeo 1,5% (R$ 0,64) sobre R$ 42,99 — potencial do painel, NÃO lançada como venda. Foto real principal confirmada na página do produto. Produto do vídeo de organizador de carro (público: motoristas de aplicativo).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('organizador-carro-banco-traseiro-multifuncional-shopee-6l6ulaci80', 'Organizador de Carro Banco Traseiro Multifuncional Porta Objetos Suporte Celular Gancho pendurável', 'automotivo', 'shopee', 4299, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820m5-msg9i104nshz2d', 'https://s.shopee.com.br/6L6uLACi80', '2026-12-19T00:00:00-03:00', null, null, false, true, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Kit Sacos de Lixo Lavanda Perfumado 34x38cm (19/12/2026): link de afiliado gerado no painel do Kleyton, produto da loja aspasshop. Preço a partir de R$ 24,00 (2 rolos); preço original R$ 32,00 confirmado no anúncio, desconto de 25% — entra nas Promoções do Dia. Nota 4,9, 13.499 avaliações e +30 mil vendidos na página. Comissão do painel: sem extra; Shopee Lives 5% (R$ 1,20), social 3% (R$ 0,72), Vídeo 1,5% (R$ 0,36) sobre R$ 24,00 — potencial do painel, NÃO lançada como venda. Foto real principal confirmada na página do produto. Produto do carrossel, Story e Reels de 19/12/2026.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('kit-sacos-de-lixo-lavanda-perfumado-34x38-shopee-4llpy6zlyr', 'Kit Sacos de Lixo Lavanda Perfumado 34x38cm — Neutraliza Odor, Pia e Banheiro', 'casa', 'shopee', 2400, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-8262d-ml0odm1dhon840', 'https://s.shopee.com.br/4LLpy6Zlyr', '2026-12-19T00:00:00-03:00', null, null, false, true, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Leva de 5 produtos da Shopee (noite de 19/12/2026): links curtos de afiliado que o Kleyton mandou, dados lidos das páginas dos anúncios na mesma noite. Comissões NÃO exibidas no painel — ficam "a confirmar", nada lançado como venda.
-- (1) TOYADENT Pasta Espuma Muda de Cor 90g (loja Toya Corp): R$ 19,90, de R$ 39,90; nota 4,8 e +100 mil vendidos. Foto real principal confirmada na página do produto.
-- (2) Shorts Cinta Modelador Levanta Bumbum (loja L # Y MODAS ATACADO): R$ 24,49 com cupom (R$ 24,99 sem cupom); nota 4,9 e +80 mil vendidos. SEM foto real por enquanto — a mídia principal do anúncio é vídeo; entra com capa ilustrativa KR própria até a foto real chegar.
-- (3) Blusa Regata Feminina Gola Boba Drapeada (loja Tamara Doce): R$ 18,99, de R$ 49,00; nota 4,6 e +10 mil vendidos. Foto real principal confirmada na página do produto.
-- (4) Creatina Monohidratada Growth Supplements (Loja Oficial GROWTH SUPPLEMENTS): R$ 32,90; nota 5,0 e +70 mil vendidos. SEM foto real por enquanto — a mídia principal do anúncio é vídeo; entra com capa ilustrativa KR própria. Produto DIFERENTE da Creatina Dark Lab já cadastrada (outra marca/anúncio).
-- (5) Kit 3 Lâmpadas LED Empalux 30W E27 6500K (loja NUTRIWORLD): R$ 24,99, de R$ 49,90; nota 4,7 e +20 mil vendidos. SEM foto real por enquanto — a mídia principal do anúncio é vídeo; entra com capa ilustrativa KR própria. Produto DIFERENTE da luminária/lâmpada LED com sensor já cadastrada (este é kit com 3 lâmpadas de rosca E27).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('pasta-espuma-toyadent-muda-de-cor-90g-shopee-5auxycbr4', 'TOYADENT Pasta Espuma Muda de Cor, Refresca o Hálito, 90g', 'beleza', 'shopee', 1990, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820m6-mqr76qfkkmpv2d', 'https://s.shopee.com.br/5AuxYyCbR4', '2026-12-19T00:00:00-03:00', null, null, false, false, true),
  ('shorts-cinta-modelador-levanta-bumbum-shopee-9fnmvhl8cw', 'Shorts Cinta Modelador Levanta Empina Bumbum Feminina Alta Compressão Shortinho', 'moda', 'shopee', 2449, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-ltdnldgr2fco96', 'https://s.shopee.com.br/9fNMvHL8CW', '2026-12-19T00:00:00-03:00', null, null, false, false, true),
  ('blusa-regata-feminina-gola-boba-drapeada-shopee-8krzkqybpo', 'Blusa Regata Feminina Gola Boba Drapeada Suplex Elegante Social Casual Verão', 'moda', 'shopee', 1899, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820ld-mv91tfezp1qb13', 'https://s.shopee.com.br/8KrzKqYBpO', '2026-12-19T00:00:00-03:00', null, null, false, false, true),
  ('creatina-monohidratada-growth-supplements-shopee-akd3ifixee', 'Creatina Monohidratada - Growth Supplements - Sem sabor em pó', 'academia', 'shopee', 3290, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-8259o-msdjsuyzmzgod8', 'https://s.shopee.com.br/AKd3ifIXeE', '2026-12-19T00:00:00-03:00', null, null, false, false, true),
  ('kit-3-lampadas-led-empalux-30w-e27-shopee-9pgn7lteq3', 'Kit 3 Lâmpadas LED Empalux 30W E27 6500K Branco Frio', 'casa', 'shopee', 2499, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-82607-mlqpl5qdkiki89', 'https://s.shopee.com.br/9pgn7ltEq3', '2026-12-19T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Parafusadeira TORZA TOOL 21V 120N.M (noite de 19/12/2026): link curto de afiliado que o Kleyton mandou, dados lidos da página do anúncio na mesma noite. Preço cadastrado R$ 274,65 = valor no Pix com cupom (R$ 295,00 sem cupom); preço original R$ 518,00, desconto de 43%. Nota 4,9, 148 avaliações e 298 vendidos na página. Foto real principal confirmada na página do produto. Comissão NÃO exibida — fica "a confirmar", nada lançado como venda. Produto DIFERENTE das parafusadeiras já cadastradas (Nakasaki 25V e kit brushless de impacto — outra marca/anúncio).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('parafusadeira-21v-120nm-torza-tool-shopee-30qt93xeos', 'Parafusadeira a Bateria 21V 120N.M Profissional Portátil Furadeira Parafusadeira 2 Baterias 2.0AH', 'ferramentas', 'shopee', 27465, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820ls-mndnbxbnng1uc7', 'https://s.shopee.com.br/30qT93xEos', '2026-12-19T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Kit de lavagem Vonixx/Vintex (noite de 19/12/2026): link curto de afiliado que o Kleyton mandou, dados lidos da página do anúncio na mesma noite. Loja Formula Brilho. Preço cadastrado R$ 108,49 = valor no Pix (R$ 114,20 nos outros métodos); a página NÃO exibia preço "de". Nota 4,9, 1,2 mil avaliações e +2 mil vendidos na página. Foto real principal confirmada na página do produto (mesmo arquivo no CDN oficial da Shopee). Comissão NÃO exibida — fica "a confirmar", nada lançado como venda.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('kit-shampoo-v-floc-cera-vonixx-vintex-shopee-7visxx30u', 'Kit Shampoo V-Floc Cera Tok Final Revitalizador Intense Pneu Pretinho Vonixx Vintex', 'automotivo', 'shopee', 10849, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820lf-ml6qsq8han0k42', 'https://s.shopee.com.br/7VIsXxX30U', '2026-12-19T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Leva de 4 produtos da Shopee (20/12/2026): itens da lista dos mais procurados e mais vendidos, links de afiliado gerados no painel dele e dados lidos das páginas dos anúncios no mesmo dia. Preços cadastrados = valor no Pix; comissões NÃO exibidas no painel — ficam "a confirmar", nada lançado como venda. Todos com foto real principal confirmada.
-- (1) Air Fryer Fritadeira Elétrica 5L Elgin Cinq Fry 1500W Preta (loja BUMPER MAGAZINE, Oficial/Mall): R$ 237,50 no Pix (R$ 249,99 nos outros métodos); preço "de" não informado no anúncio. Nota 4,9, 317 avaliações e 595 vendidos.
-- (2) PlayStation 5 Slim Disk 1TB 1 Controle Branco Sony (loja Magalu, Oficial/Mall): R$ 4.691,08 no Pix (R$ 5.099,00 nos outros métodos). Nota 5,0, 104 avaliações e +1 mil vendidos.
-- (3) Smartphone Samsung Galaxy A17 256GB 8GB RAM 4G (loja Zema Oficial, Mall): R$ 1.267,67 no Pix (R$ 1.377,90 nos outros métodos). Nota 4,9, 121 avaliações e +1 mil vendidos. Estoque em apenas 1 unidade na leitura de 20/12/2026.
-- (4) Areia Higiênica Biodegradável Catbio 8Kg (2 pacotes de 4kg) Max Clean Grãos Finos (loja PET MANIA Casa de Ração): R$ 123,50 no Pix (R$ 129,99 nos outros métodos). Nota 4,9 e +1 mil vendidos (varia por variação do anúncio). Entrou em "casa" e foi movida para "pet" em 21/12/2026, quando a categoria foi criada.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('air-fryer-fritadeira-eletrica-5l-elgin-cinq-fry-shopee-5auymjpcq3', 'Air Fryer Fritadeira Elétrica 5L Elgin Cinq Fry 1500W Preta', 'cozinha', 'shopee', 23750, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820mh-mpayy5tkqr5v08', 'https://s.shopee.com.br/5AuymjpCq3', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('playstation-5-slim-disk-1tb-sony-shopee-40j1oatecq', 'PlayStation 5 Slim Disk 1TB 1 Controle Branco Sony', 'tecnologia', 'shopee', 469108, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-825a2-mwsoqknns5xl89', 'https://s.shopee.com.br/40j1OateCq', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('smartphone-samsung-galaxy-a17-256gb-shopee-4b2ratt0rt', 'Smartphone Samsung Galaxy A17 256GB 8GB RAM 4G', 'tecnologia', 'shopee', 126767, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-8257u-mw00xgcjv3t69e', 'https://s.shopee.com.br/4B2Ratt0rt', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('areia-higienica-biodegradavel-catbio-8kg-shopee-4llrncscnw', 'Areia Higiênica Biodegradável Catbio 8Kg (2 pacotes de 4kg) Max Clean Grãos Finos', 'pet', 'shopee', 12350, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-mcuzzqxt5zjm27', 'https://s.shopee.com.br/4LLrnCsNWw', '2026-12-20T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Leva de 3 produtos da Shopee (20/12/2026): continuação da lista dos mais procurados e mais vendidos, links de afiliado gerados no painel dele e dados lidos das páginas dos anúncios no mesmo dia. Comissões NÃO exibidas no painel — ficam "a confirmar", nada lançado como venda. Todos com foto real principal confirmada.
-- (1) Protetor Solar Facial PS-01 FPS 60 Principia (loja Principia Skincare, Oficial/Mall): R$ 49,14 (preço "de" R$ 53,99). Nota 4,9, 124,3 mil avaliações e +200 mil vendidos.
-- (2) Liquidificador Mondial L-99 Turbo 550W 3 Velocidades (loja LOI BRASIL, Mall/Oficial): preço cadastrado R$ 96,61 = valor no Pix com cupom (R$ 112,99 sem cupom). Nota 4,9, 132,5 mil avaliações e +200 mil vendidos.
-- (3) Aspirador de Pó e Água WAP GTW 10 1400W 10 Litros 127V (loja Webcontinental ES, Mall/Oficial): preço cadastrado R$ 238,55 = valor no Pix com cupom (R$ 279,00 sem cupom). Nota 4,9, 3 mil avaliações e +6 mil vendidos. Produto DIFERENTE da Lavadora de Alta Pressão WAP já cadastrada.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('protetor-solar-facial-ps-01-fps-60-principia-shopee-gszrbnlgl', 'Protetor Solar Facial PS-01 FPS 60 Principia', 'beleza', 'shopee', 4914, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-81z1k-mibo3qlzh3peb9', 'https://s.shopee.com.br/gSZRBNlGl', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('liquidificador-mondial-l-99-turbo-550w-shopee-w99esoobk', 'Liquidificador Mondial L-99 Turbo 550W 3 Velocidades', 'cozinha', 'shopee', 9661, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-mc83lzgsjahsc3', 'https://s.shopee.com.br/W99EsOObk', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('aspirador-po-agua-wap-gtw-10-1400w-shopee-lpj2zp1wj', 'Aspirador de Pó e Água WAP GTW 10 1400W 10 Litros 127V', 'casa', 'shopee', 23855, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-7rdwc-m0z2bbz1q0sn91', 'https://s.shopee.com.br/Lpj2ZP1wj', '2026-12-20T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Leva de 4 produtos da Shopee (20/12/2026): continuação da lista dos mais procurados e mais vendidos, links de afiliado gerados no painel dele e dados lidos das páginas dos anúncios no mesmo dia. Comissões NÃO exibidas no painel — ficam "a confirmar", nada lançado como venda. Todos com foto real principal confirmada.
-- (1) Tapete Higiênico Cachorro Pet Cães 50un 60x60 Antivazamento (loja ZENTRA IMPORTS): preço cadastrado R$ 46,05 = valor no Pix com cupom (R$ 46,99 sem cupom). Nota 4,8, 4,4 mil avaliações e +8 mil vendidos. Entrou em "casa" e foi movido para "pet" em 21/12/2026, quando a categoria foi criada.
-- (2) Fralda Pampers Pants Ajuste Total Jumbo XG 66 Unidades (loja Pampers By Sage's, Mall): preço cadastrado R$ 144,02 = valor no Pix com cupom (R$ 151,60 nos outros métodos). Nota 4,9, 58 avaliações e 472 vendidos. Entrou em "casa" e foi movida para "kids" em 21/12/2026, quando a categoria foi criada.
-- (3) Smartwatch Samsung Galaxy Fit 3 SM-R390 40mm Grafite (loja Mega Byte Magazine, Mall): preço cadastrado R$ 243,94 = valor no Pix com cupom (R$ 285,31 sem cupom). Nota 5,0, 2,3 mil avaliações e +5 mil vendidos.
-- (4) Floratta Red Desodorante Colônia O Boticário 75ml (loja Maisonn Essenza): preço cadastrado R$ 137,92 = valor no Pix com cupom (R$ 168,79 sem cupom). Nota 5,0, 13 avaliações e 39 vendidos. ATENÇÃO: loja NÃO-oficial e volume baixo; as avaliações afirmam produto original.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('tapete-higienico-cachorro-pet-50un-60x60-shopee-6vqmowlo7u', 'Tapete Higiênico Cachorro Pet Cães 50un 60x60 Antivazamento', 'pet', 'shopee', 4605, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-8259x-msfonx5h39je61', 'https://s.shopee.com.br/6VQMOWlO7u', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('fralda-pampers-pants-ajuste-total-xg-66-shopee-6l6wcdm1st', 'Fralda Pampers Pants Ajuste Total Jumbo XG 66 Unidades', 'kids', 'shopee', 14402, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/13a9064d0bc94bccfa02db1fb13da312', 'https://s.shopee.com.br/6L6wCDm1St', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('smartwatch-samsung-galaxy-fit-3-sm-r390-shopee-5vxpcgpc9k', 'Smartwatch Samsung Galaxy Fit 3 SM-R390 40mm Grafite', 'tecnologia', 'shopee', 24394, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-7rdwf-mcjnhbqzlmww8c', 'https://s.shopee.com.br/5VXpCgpC9k', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('floratta-red-desodorante-colonia-oboticario-75ml-shopee-5lep0nppuj', 'Floratta Red Desodorante Colônia O Boticário 75ml', 'beleza', 'shopee', 13792, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-m6lkjzlhz19s7b', 'https://s.shopee.com.br/5LEP0NppUj', '2026-12-20T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Leva de 5 produtos da Shopee (20/12/2026): continuação da lista dos mais procurados e mais vendidos, links de afiliado gerados no painel dele e dados lidos das páginas dos anúncios no mesmo dia. Comissões NÃO exibidas no painel — ficam "a confirmar", nada lançado como venda. Todos com foto real principal confirmada.
-- (1) Papel Higiênico Neve Supreme Folha Tripla Leve 24 Pague 21 (loja Sage's, Oficial): R$ 61,91 (preço "de" R$ 64,04). Nota 5,0, 458 avaliações e 927 vendidos.
-- (2) Lava-Roupas Líquido Omo Lavagem Perfeita 3L (loja Sage's, Oficial): R$ 43,59. Nota 5,0, 8 avaliações e 36 vendidos. Preço menor que o campeão do Mercado Livre (R$ 62,90), mas volume ainda baixo na Shopee.
-- (3) Controle sem Fio DualSense PS5 Sony Branco (loja Magalu, Oficial): preço cadastrado R$ 386,64 = valor no Pix (R$ 406,98 nos outros métodos). Nota 5,0, 230 avaliações e 851 vendidos.
-- (4) Cicaplast Baume B5+ La Roche-Posay 40ml (loja Beleza na Web, Oficial): preço cadastrado R$ 108,21 = valor no Pix (R$ 113,90 nos outros métodos). Nota 5,0, 776 avaliações e +1 mil vendidos. No Mercado Livre o campeão sai a R$ 71,09, mas ainda sem link de afiliado dele lá.
-- (5) Hot Wheels Pacote com 5 Carros Sortidos Mattel (loja Ri Happy, Oficial): R$ 69,99 (preço "de" R$ 99,99). Nota 4,9, 12 avaliações e 86 vendidos. Categoria "casa" porque o site ainda não tem categoria brinquedos.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('papel-higienico-neve-supreme-folha-tripla-24-rolos-shopee-3ltkdyejis', 'Papel Higiênico Neve Supreme Folha Tripla Leve 24 Pague 21', 'casa', 'shopee', 6191, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-7rd4q-lvyslwa7nt5u57', 'https://s.shopee.com.br/3LTKdxEjis', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('lava-roupas-liquido-omo-lavagem-perfeita-3l-shopee-3vmkqge6nv', 'Lava-Roupas Líquido Omo Lavagem Perfeita 3L', 'casa', 'shopee', 4359, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-8258d-mwaeboovfa4mb6', 'https://s.shopee.com.br/3VmkqGE6Nv', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('controle-sem-fio-dualsense-ps5-sony-branco-shopee-30quflg0oq', 'Controle sem Fio DualSense PS5 Sony Branco', 'tecnologia', 'shopee', 38664, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-825ax-muao0rzhwl528c', 'https://s.shopee.com.br/30qUFLG0Oq', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('cicaplast-baume-b5-la-roche-posay-40ml-shopee-3b9urefn3t', 'Cicaplast Baume B5+ La Roche-Posay 40ml', 'beleza', 'shopee', 10821, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-825zu-mjec6t7jvawwd4', 'https://s.shopee.com.br/3B9uReFN3t', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('hot-wheels-pacote-5-carros-sortidos-mattel-shopee-2gddqjhh4o', 'Hot Wheels Pacote com 5 Carros Sortidos Mattel', 'casa', 'shopee', 6999, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-825b5-mutingktil1d59', 'https://s.shopee.com.br/2gDdqjHH4o', '2026-12-20T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Leva de 5 produtos da Shopee (20/12/2026): continuação da lista dos mais procurados e mais vendidos, links de afiliado gerados no painel dele e dados lidos das páginas dos anúncios no mesmo dia. Comissões NÃO exibidas no painel — ficam "a confirmar", nada lançado como venda. Todos com foto real principal confirmada.
-- (1) Mochila Feminina Grande Capacidade À Prova D'água Couro PU Antifurto (loja Yovette.br): R$ 50,99 (varia R$ 50,99–55,99 por cor). Nota 4,9, 1,2 mil avaliações e +5 mil vendidos.
-- (2) Cortina 100% Blackout Linho 4,00 x 2,80 Premium (loja Caetano_Enxovais): preço cadastrado R$ 194,66 = valor no Pix (R$ 204,90 nos outros métodos; varia por cor/tamanho). Nota 4,9, 3,7 mil avaliações e +9 mil vendidos. Produto DIFERENTE da Cortina de LED Fada já cadastrada (decorativa, não é blackout).
-- (3) Mini Compressor de Ar Portátil Recarregável Digital USB Calibrador de Pneu (loja SUPER CHETO): R$ 59,98 (preço "de" R$ 129,99, oferta relâmpago). Nota 4,9, 44,5 mil avaliações e +80 mil vendidos.
-- (4) Retrovisor Espelho Moto BMW F800 GS Rosca Honda Haste Curta, o par (loja LM_RACE, Oficial/Mall): R$ 27,93 (preço "de" R$ 43,90). Nota 4,9, 23,9 mil avaliações e +40 mil vendidos.
-- (5) Kit 3 Calça Pantalona Feminina Wide Leg com Elástico (loja CONFC MODAS): R$ 65,54 (preço "de" R$ 113,00, oferta relâmpago). Nota 4,7, 6,7 mil avaliações e +10 mil vendidos.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('mochila-feminina-grande-capacidade-prova-dagua-couro-pu-antifurto-shopee-8ayap3mipf', 'Mochila Feminina Grande Capacidade À Prova D''água Couro PU Antifurto', 'moda', 'shopee', 5099, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/cn-11134211-820l4-mwp8ef76k4xzad', 'https://s.shopee.com.br/8AYaP3MIPF', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('cortina-100-blackout-linho-400x280-premium-shopee-8ks0bmlf4i', 'Cortina 100% Blackout Linho 4,00 x 2,80 Premium', 'casa', 'shopee', 19466, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820l7-mm53mrhw3y84dc', 'https://s.shopee.com.br/8Ks0bMLf4I', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('mini-compressor-ar-portatil-recarregavel-digital-usb-calibrador-pneu-shopee-8vbqnfl1jl', 'Mini Compressor de Ar Portátil Recarregável Digital USB Calibrador de Pneu', 'automotivo', 'shopee', 5998, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134211-7r98o-lor192hhl5ma45', 'https://s.shopee.com.br/8VBQnfL1jL', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('retrovisor-espelho-moto-bmw-f800-gs-rosca-honda-haste-curta-shopee-a00eaqfjge', 'Retrovisor Espelho Moto BMW F800 GS Rosca Honda Haste Curta', 'automotivo', 'shopee', 2793, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-7rdw9-mdg9qa50ynqc6a', 'https://s.shopee.com.br/A00EaQFJge', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('kit-3-calca-pantalona-feminina-wide-leg-elastico-shopee-aajemjeglh', 'Kit 3 Calça Pantalona Feminina Wide Leg com Elástico', 'moda', 'shopee', 6554, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-81z1k-mhff9qok32mfb4', 'https://s.shopee.com.br/AAJemjEgLh', '2026-12-20T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Leva de 5 produtos da Shopee (20/12/2026): continuação da lista dos mais procurados e mais vendidos, links de afiliado gerados no painel dele e dados lidos das páginas dos anúncios no mesmo dia. Todos com foto real principal confirmada e na categoria tecnologia. Comissões NÃO exibidas no painel — ficam "a confirmar", nada lançado como venda — EXCETO a da JBL Go 4, exibida no painel como 9% por venda (potencial do painel; não entra na tabela commissions, que só registra comissão lançada).
-- (1) iPhone 17 256GB 5G Tela 6,3" 48MP (loja ArizonaShop): preço cadastrado R$ 6.349,00 = valor no Pix com cupom (R$ 6.899,00 sem cupom; preço de oferta relâmpago, pode mudar). Nota 5,0, 796 avaliações e +1 mil vendidos.
-- (2) Fire TV Stick HD 2ª Geração 2026 Amazon com Alexa (loja Magalu, Mall/Oficial): preço cadastrado R$ 278,87 = valor no Pix (R$ 293,54 nos outros métodos). Nota 5,0, 6 avaliações e 66 vendidos — anúncio novo da Magalu, volume ainda baixo.
-- (3) Gift Card PlayStation Store R$ 150, código digital (produto digital da Shopee; vendedor não identificado na página desktop): R$ 150,00 (valor de face). Nota 5,0 e +7 mil vendidos. Natureza DIGITAL: é código enviado após a compra, não produto físico.
-- (4) Microfone de Lapela Hollyland Lark M2 Combo Duo USB-C/Lightning/Câmera (loja ZeM Acessorios): preço cadastrado R$ 651,25 = valor no Pix (R$ 707,88 nos outros métodos; oferta relâmpago). Nota 5,0, 1,7 mil avaliações e +5 mil vendidos.
-- (5) Caixa de Som JBL Go 4 Bluetooth Portátil à Prova D'água (loja Best Online, Oficial/Mall): preço cadastrado R$ 365,66 = valor no Pix (R$ 384,90 nos outros métodos). Nota 5,0, 1 avaliação e 1 vendido — original confirmado (marca JBL/Harman e homologação Anatel), volume baixo na Shopee e preço maior que o campeão do Mercado Livre (R$ 257,46). Comissão exibida no painel: 9%.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('iphone-17-256gb-5g-tela-63-48mp-shopee-80faeetpfz', 'iPhone 17 256GB 5G Tela 6,3" 48MP', 'tecnologia', 'shopee', 634900, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820mc-mng5po7spix0de', 'https://s.shopee.com.br/80FAEETpfZ', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('fire-tv-stick-hd-2-geracao-2026-amazon-alexa-shopee-8vbqp9rveg', 'Fire TV Stick HD 2ª Geração 2026 Amazon com Alexa', 'tecnologia', 'shopee', 27887, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-8258p-muwgpodhy2ve48', 'https://s.shopee.com.br/8VBQp9Rveg', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('gift-card-playstation-store-150-digital-shopee-8ks0cqsyzf', 'Gift Card PlayStation Store R$ 150 (Código Digital)', 'tecnologia', 'shopee', 15000, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134225-7r98o-lwegh7x8086u53', 'https://s.shopee.com.br/8Ks0cqSYzf', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('microfone-lapela-hollyland-lark-m2-combo-duo-shopee-aajeodlah2', 'Microfone de Lapela Hollyland Lark M2 Combo Duo (USB-C/Lightning/Câmera)', 'tecnologia', 'shopee', 65125, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-82582-mgcs5uyued5514', 'https://s.shopee.com.br/AAJeoDLaH2', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('caixa-som-jbl-go-4-bluetooth-portatil-prova-dagua-shopee-a00ebumdc1', 'Caixa de Som JBL Go 4 Bluetooth Portátil à Prova D''água', 'tecnologia', 'shopee', 36566, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-81z1k-mgzbi4n1kxl138', 'https://s.shopee.com.br/A00EbuMDc1', '2026-12-20T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Leva de 6 produtos da Shopee (20/12/2026): continuação da lista dos mais procurados e mais vendidos, links de afiliado gerados no painel dele e dados lidos das páginas dos anúncios no mesmo dia. Todos com foto real principal confirmada. Comissões NÃO exibidas no painel — ficam "a confirmar", nada lançado como venda.
-- (1) Bundle Nintendo Switch 2 + Mario Kart World Preto (loja Webfones, Oficial/Mall Nintendo): preço cadastrado R$ 3.826,28 = valor no Pix com cupom (R$ 4.199,00 sem cupom). Nota 4,9, 339 avaliações e 962 vendidos.
-- (2) Notebook Samsung Galaxy Book4 NP750XGK Core 5 8GB 512GB SSD 15,6" (loja Magalu, Oficial): preço cadastrado R$ 4.369,08 = valor no Pix (R$ 4.749,00 nos outros métodos). Nota 5,0, 7 avaliações e 31 vendidos.
-- (3) Geladeira Brastemp Frost Free 385L Duplex Inox BRM46MK (loja brastempoficial, Oficial/Mall): preço cadastrado R$ 2.515,28 = valor no Pix com cupom (R$ 2.934,00 sem cupom). Nota 4,9, 1,7 mil avaliações e +3 mil vendidos.
-- (4) Ar-Condicionado Samsung Split Inverter WindFree AI 12.000 BTUs 220V (loja Engage Eletro, Oficial/Mall): preço cadastrado R$ 2.095,00 = valor no Pix (R$ 2.277,17 nos outros métodos). Nota 4,9, 207 avaliações e 734 vendidos. Anúncio SOB ENCOMENDA: envio após 5 dias.
-- (5) Smart TV Samsung 50" Crystal UHD 4K UN50U8000 (loja Magalu, Oficial): preço cadastrado R$ 2.532,75 = valor no Pix (R$ 2.752,99 nos outros métodos). Nota 4,9, 106 avaliações e 1.800 vendidos.
-- (6) Camiseta Brasil Torcedor Copa 2026 Dry Fit (loja PARIISGRIFES): R$ 23,93 (preço "de" R$ 39,87). Nota 5,0, 43 avaliações e 114 vendidos. MODELO SIMILAR de torcedor — NÃO é a camisa oficial da Seleção; o nome e a descrição no site deixam isso claro. Loja nova (4 meses) com resposta de chat baixa.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('bundle-nintendo-switch-2-mario-kart-world-preto-shopee-3b9utrdhq4', 'Bundle Nintendo Switch 2 + Mario Kart World Preto', 'tecnologia', 'shopee', 382628, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820l5-mu110i5xnsarbe', 'https://s.shopee.com.br/3B9uTrdhq4', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('notebook-samsung-galaxy-book4-np750xgk-core-5-8gb-512gb-shopee-30quhyelb3', 'Notebook Samsung Galaxy Book4 NP750XGK Core 5 8GB 512GB SSD 15,6"', 'tecnologia', 'shopee', 436908, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-825an-muc1bwdml8g3c5', 'https://s.shopee.com.br/30qUHYeLB3', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('geladeira-brastemp-frost-free-385l-duplex-inox-brm46mk-shopee-2qx45feyw2', 'Geladeira Brastemp Frost Free 385L Duplex Inox BRM46MK', 'casa', 'shopee', 251528, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-8259u-mv2mlrt9jgna35', 'https://s.shopee.com.br/2qX45FeyW2', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('ar-condicionado-samsung-split-inverter-windfree-ai-12000-btus-shopee-2gddswfbr1', 'Ar-Condicionado Samsung Split Inverter WindFree AI 12.000 BTUs 220V', 'casa', 'shopee', 209500, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-81z1k-mgqwgy9x7jls91', 'https://s.shopee.com.br/2gDdswfbr1', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('smart-tv-samsung-50-crystal-uhd-4k-un50u8000-shopee-3qpbh5baug', 'Smart TV Samsung 50" Crystal UHD 4K UN50U8000', 'tecnologia', 'shopee', 253275, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-8258d-muc1fkk1evid25', 'https://s.shopee.com.br/3qPbH5bAUG', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('camiseta-brasil-torcedor-copa-2026-dry-fit-similar-shopee-a00ecr8kcn', 'Camiseta Brasil Torcedor Copa 2026 Dry Fit (Modelo Similar — Não Oficial)', 'moda', 'shopee', 2393, 'Modelo similar de torcedor, inspirado na Seleção Brasileira. Não é a camisa oficial.', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-82598-mtpv9heqzoci03', 'https://s.shopee.com.br/A00EcR8kcN', '2026-12-20T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Leva de 3 produtos do Mercado Livre (20/12/2026): rodada de diversificação de plataformas, links de afiliado gerados na Central de Afiliados dele e dados lidos das páginas dos anúncios no mesmo dia. Todos com foto real principal confirmada. Comissões NÃO exibidas — ficam "a confirmar", nada lançado como venda.
-- (1) Kit Karssellé Shampoo 1L + Condicionador 1L + Máscara 500g Collagen (vendedor mercadocentral, MercadoLíder Platinum): R$ 56,99. Nota 4,3, 2.860 opiniões e +10 mil vendidos. A grafia da marca no anúncio é "Karssellé" e a nota 4,3 fica abaixo do padrão 4,7 das outras levas; é o kit campeão de vendas do ML (na Shopee o kit Karseell não aparecia na busca).
-- (2) Amazon Echo Dot 5ª Geração com Alexa Preto Charcoal (loja oficial Alexa, MercadoLíder Platinum): R$ 391,92 (preço "de" R$ 649,00). Nota 4,8, 197.594 opiniões e +100 mil vendidos — o genuíno que faltava; na Shopee o anúncio Mall estava sem vendas.
-- (3) Google Gemini Advanced AI Pro Digital 18 Meses (vendedor REDEKNIGHTLTDA): R$ 284,90 (preço "de" R$ 299,90 com cupom). Nota 4,6, 9 opiniões e +50 vendidos. Existe 1 avaliação de 1 estrela questionando se o vendedor honra os 18 meses e o anúncio marcava "últimas 5 unidades".
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('kit-karsselle-shampoo-1l-condicionador-1l-mascara-500g-collagen-2pzfibh', 'Kit Karssellé Shampoo 1L + Condicionador 1L + Máscara 500g Collagen', 'beleza', 'mercado-livre', 5699, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_660221-MLB116758235129_082026-O-kit-karsselle-shampoo-1l-condicionador-1l-mascara-500g-.webp', 'https://meli.la/2PzfibH', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('amazon-echo-dot-5-geracao-com-alexa-preto-charcoal-1sefsnn', 'Amazon Echo Dot 5ª Geração com Alexa Preto Charcoal', 'tecnologia', 'mercado-livre', 39192, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_870521-MLA116780549468_092026-O.webp', 'https://meli.la/1SEfsnN', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('google-gemini-advanced-ai-pro-digital-18-meses-24fvtj4', 'Google Gemini Advanced AI Pro Digital 18 Meses', 'tecnologia', 'mercado-livre', 28490, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_649906-MLB116128758077_082026-O.webp', 'https://meli.la/24FVtJ4', '2026-12-20T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Leva de 2 produtos do Mercado Livre (20/12/2026): lista de ferramentas, links de afiliado gerados na Central de Afiliados dele e dados lidos das páginas dos anúncios no mesmo dia. FOTOS CORRIGIDAS em 20/12/2026: as URLs originais exibiam o placeholder "imagem indisponível" do ML no site; foram trocadas pelas URLs og:image reais dos anúncios, verificadas retornando a foto real de cada produto. Comissões NÃO exibidas — ficam "a confirmar", nada lançado como venda.
-- (1) Jogo de Chave Boca e Estrela Combinada Aço 6–22mm 12 Peças (loja oficial The Black Tools, MercadoLíder Platinum): R$ 64,98 (preço "de" R$ 119,90). Nota 5,0, 12 opiniões e +100 vendidos.
-- (2) Esmerilhadeira Angular Bosch GWS 700 710W 115mm 127V (vendedor Inter Level Brasil, loja oficial, MercadoLíder Platinum): R$ 395,81. Nota 4,9, 58 opiniões e +100 vendidos.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('jogo-de-chave-boca-e-estrela-combinada-aco-6-22mm-12-pecas-25h73cl', 'Jogo de Chave Boca e Estrela Combinada Aço 6–22mm 12 Peças', 'ferramentas', 'mercado-livre', 6498, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_694649-MLA116827957281_082026-O-jogo-de-chave-boca-e-estrela-combinada-aco-622-mm-12-pcs.webp', 'https://meli.la/25h73cL', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('esmerilhadeira-angular-bosch-gws-700-710w-115mm-127v-2qqdyfb', 'Esmerilhadeira Angular Bosch GWS 700 710W 115mm 127V', 'ferramentas', 'mercado-livre', 39581, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_622594-MLB110950801131_042026-O-esmerilhadeira-angular-115mm-710w-gws-700-bosch-127v.webp', 'https://meli.la/2QQDYfb', '2026-12-20T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Leva de 4 produtos do Mercado Livre (20/12/2026): lista de ferramentas, links de afiliado gerados na Central de Afiliados dele e dados lidos das páginas dos anúncios no mesmo dia. Comissões NÃO exibidas — ficam "a confirmar", nada lançado como venda.
-- (1) Mini Soprador de Ar Turbo Davely 130000rpm USB-C Recarregável (loja I LOVE PEN, Oficial, MercadoLíder Platinum): R$ 46,90 (preço "de" R$ 96,00). Nota 4,5, 11.856 opiniões e +50 mil vendidos. FOTO CORRIGIDA em 20/12/2026: a URL original retornou o GIF placeholder "imagem indisponível" do ML na conferência da rede de testes; foi trocada pela URL og:image real do anúncio, verificada retornando a foto real do produto.
-- (2) Pistola de Pintura Elétrica HVLP 1.250L 600W TPP150 The Black Tools (loja oficial The Black Tools, Platinum): R$ 193,09 (preço "de" R$ 299,90). Nota 4,8, 8.286 opiniões e +10 mil vendidos. Foto real principal confirmada. O comprador escolhe a voltagem 127V/220V na página do anúncio.
-- (3) Kit Eletricista Tramontina 9 Peças — 3 alicates + 3 chaves de fenda + 3 Philips (vendedor MULTIFLEXDISTRIBUIDOR23, MercadoLíder): R$ 148,90. Nota 4,9, 188 opiniões e +500 vendidos. FOTO CORRIGIDA em 20/12/2026: a URL original retornou o GIF placeholder "imagem indisponível" do ML na conferência da rede de testes; foi trocada pela URL og:image real do anúncio, verificada retornando a foto real do produto.
-- (4) Kit Ferro de Solda 60W com Regulagem + Estanho e Fluxo + Pontas Extras (loja DIVINO ELETRÔNICOS, Oficial, Platinum): R$ 55,00. Nota 4,8, 2.991 opiniões e +5 mil vendidos. A voltagem é escolhida na página do anúncio. FOTO CORRIGIDA em 20/12/2026: a URL original retornou o GIF placeholder "imagem indisponível" do ML na conferência da rede de testes; foi trocada pela URL og:image real do anúncio, verificada retornando a foto real do produto.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('mini-soprador-de-ar-turbo-davely-130000rpm-usb-c-recarregavel-1psavkx', 'Mini Soprador de Ar Turbo Davely 130000rpm USB-C Recarregável', 'ferramentas', 'mercado-livre', 4690, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_674554-MLA119255486606_112026-O-mini-ventilador-soprador-ar-potente-turbo-130000rpm-assoprador-eletrico-sem-fio-recarregavel-usb-c-3-niveis-jato-forte-portatil-multiuso-limpeza-teclado-carro-acende-churrasqueira-davely.webp', 'https://meli.la/1pSavkx', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('pistola-de-pintura-eletrica-hvlp-1250l-600w-tpp150-the-black-tools-2bnuxte', 'Pistola de Pintura Elétrica HVLP 1.250L 600W TPP150 The Black Tools', 'ferramentas', 'mercado-livre', 19309, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_987172-MLA115958176971_082026-O.webp', 'https://meli.la/2BNUXTE', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('kit-eletricista-tramontina-9-pecas-1rn1r7w', 'Kit Eletricista Tramontina 9 Peças (3 alicates + 3 fenda + 3 Philips)', 'ferramentas', 'mercado-livre', 14890, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_883568-MLB92194101116_092025-O-jogo-ferramenta-9-pcs-3-fenda-3-philips-3-alicate-tramontina.webp', 'https://meli.la/1rn1R7W', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('kit-ferro-de-solda-60w-regulagem-estanho-fluxo-pontas-extras-1aqz4fo', 'Kit Ferro de Solda 60W com Regulagem + Estanho e Fluxo + Pontas Extras', 'ferramentas', 'mercado-livre', 5500, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_704332-MLA122293426921_112026-O-kit-ferro-de-solda-60w-estanho-com-fluxo-regulagem-premium-pontas-extras-220.webp', 'https://meli.la/1AQZ4Fo', '2026-12-20T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Leva de 7 produtos do Mercado Livre (20/12/2026): lista dos mais compartilhados enviada por ele, links de afiliado gerados na Central de Afiliados dele e dados lidos das páginas dos anúncios no mesmo dia. Comissões NÃO exibidas — ficam "a confirmar", nada lançado como venda.
-- (1) Kit 10 Cuecas Boxer Lupo Algodão (loja oficial Osure, Platinum): R$ 175,49 (preço "de" R$ 449,99). Nota 4,8, 45.312 opiniões e +100 mil vendidos. FOTO CORRIGIDA em 20/12/2026: a URL original retornava o GIF placeholder "imagem indisponível" do ML em todas as variantes testadas (-R, -O e -F); trocada pela URL og:image real reextraída do anúncio logado e verificada retornando a foto real (WebP 500×456).
-- (2) Patinete Infantil 3 Rodas Dobrável LED ATENTU (loja oficial ATENTU): R$ 52,90 (preço "de" R$ 78,99). Nota 4,6, 33.520 opiniões e +50 mil vendidos. Entrou em "casa" porque o site ainda não tem categoria brinquedos. Foto na forma og:image (-O): a URL original (-R) era miniatura de 70px.
-- (3) Kit 9 Pares Meias Puma Algodão Sapatilha Invisível (loja oficial Osure): R$ 69,80 (preço "de" R$ 199,98). Nota 4,8, 83.841 opiniões e +250 mil vendidos. Foto na forma og:image (-O): a URL original (-R) era miniatura de 70px.
-- (4) Cortador Fatiador Ralador de Legumes 16 Peças Mandolin Inox (loja oficial SóLar Variedades, FULL): R$ 39,77 (preço "de" R$ 59,90). Nota 4,6, 11.598 opiniões e +10 mil vendidos. Foto real confirmada.
-- (5) Perfume Árabe Asad Bourbon Lattafa 100ml Masculino (vendedor RAVISTORESP, Platinum): R$ 246,79 (preço "de" R$ 329,00). Nota 4,8, 3.938 opiniões e +10 mil vendidos. Foto real confirmada.
-- (6) Kit Caipirinha Profissional 7 Peças Inox Coqueteleira 750ml (vendedor Torvani Drinks, Platinum, FULL): R$ 71,01 (preço "de" R$ 78,90). Nota 4,9, 7.068 opiniões e +10 mil vendidos. Foto real confirmada.
-- (7) Kit Eudora Siàge Cauterização dos Fios — Shampoo + Condicionador + Máscara (vendedor 1981vendas, Platinum): R$ 166,99. Nota 4,8, 144 opiniões e +500 vendidos. Foto real confirmada.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('kit-10-cuecas-boxer-lupo-algodao-1nponp8', 'Kit 10 Cuecas Boxer Lupo Algodão', 'moda', 'mercado-livre', 17549, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_753249-MLB84466321970_052025-O-kit-10-cuecas-boxer-lupo-algodo-confortavel-box-original.webp', 'https://meli.la/1NPoNp8', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('patinete-infantil-3-rodas-dobravel-led-atentu-1ukroto', 'Patinete Infantil 3 Rodas Dobrável LED ATENTU', 'casa', 'mercado-livre', 5290, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_811577-MLA122804456657_112026-O.webp', 'https://meli.la/1uKRoTo', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('kit-9-pares-meias-puma-algodao-sapatilha-invisivel-2lgbzfj', 'Kit 9 Pares Meias Puma Algodão Sapatilha Invisível', 'moda', 'mercado-livre', 6980, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_843727-MLB76879755653_062024-O-kit-9-pares-meias-puma-algodo-sapatilha-invisivel-original.webp', 'https://meli.la/2LgbZFJ', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('cortador-fatiador-ralador-de-legumes-16-pecas-mandolin-inox-2rrccgr', 'Cortador Fatiador Ralador de Legumes 16 Peças Mandolin Inox', 'cozinha', 'mercado-livre', 3977, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_611990-MLA122182145281_112026-O.webp', 'https://meli.la/2RrCCGR', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('perfume-arabe-asad-bourbon-lattafa-100ml-masculino-2zayizq', 'Perfume Árabe Asad Bourbon Lattafa 100ml Masculino', 'beleza', 'mercado-livre', 24679, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_724231-MLB103765649504_012026-O-perfume-arabe-asad-bourbon-lattafa-100ml-masculino.webp', 'https://meli.la/2ZaYizq', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('kit-caipirinha-profissional-7-pecas-inox-coqueteleira-750ml-1nklt69', 'Kit Caipirinha Profissional 7 Peças Inox Coqueteleira 750ml', 'cozinha', 'mercado-livre', 7101, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_786293-MLB115771473449_082026-O-kit-caipirinha-profissional-7-pecas-inox-coqueteleira-750-ml.webp', 'https://meli.la/1NKLT69', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('kit-eudora-siage-cauterizacao-dos-fios-2uhspay', 'Kit Eudora Siàge Cauterização dos Fios (Shampoo + Condicionador + Máscara)', 'beleza', 'mercado-livre', 16699, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_763677-MLA99851710235_112025-O.webp', 'https://meli.la/2UHsPAY', '2026-12-20T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Leva de 6 produtos do Mercado Livre (20/12/2026): continuação da lista dos mais compartilhados enviada por ele, links de afiliado gerados na Central de Afiliados dele e dados lidos das páginas dos anúncios no mesmo dia. Comissões NÃO exibidas — ficam "a confirmar", nada lançado como venda.
-- (1) Colchão Inflável Casal O2Flow com Inflador Aveludado até 200kg (loja oficial Planeta do Bebe, FULL): R$ 129,90 (preço "de" R$ 179,90). Nota 4,6, 15.023 opiniões e +50 mil vendidos. Foto real confirmada.
-- (2) Dispenser de Detergente 3 em 1 com Porta Esponja Inox (loja oficial SóLar Variedades, FULL): R$ 36,77 (preço "de" R$ 69,90). Nota 4,8, 4.587 opiniões e +10 mil vendidos. Foto real confirmada.
-- (3) Escova Elétrica de Limpeza DeckCasa JY-6010 3000mAh (loja oficial DeckCasa): R$ 59,99 (preço "de" R$ 77,99). Nota 4,7, 69.770 opiniões e +250 mil vendidos. Foto na forma og:image (-O): a URL original (-R) era miniatura de 70px.
-- (4) Relógio de Parede LED Digital Grande com Alarme e Sensor de Umidade/Temperatura (loja oficial Armstrong): R$ 129,90 (preço "de" R$ 216,50). Nota 4,8, 1.479 opiniões e +1 mil vendidos. Foto real confirmada.
-- (5) Smart TV Samsung 32" HD LED LS32H5000 (loja oficial 2Eletro, FULL): R$ 1.073,79 (preço "de" R$ 2.000,00). Nota 4,8, 12.522 opiniões e +50 mil vendidos. Produto diferente da Smart TV Samsung 50" da Shopee já cadastrada. Foto real confirmada.
-- (6) Copo Térmico Gigante 1,2L Inox com Tampa e Canudo (vendedor Romantic Crown, FULL): R$ 48,99. Nota 4,9, 27.747 opiniões e +50 mil vendidos. Diferente dos térmicos já cadastrados (Monster 360ml, Soprano 1L e Gocase 750ml). Foto real confirmada.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('colchao-inflavel-casal-o2flow-inflador-aveludado-200kg-1tp6ndn', 'Colchão Inflável Casal O2Flow com Inflador Aveludado até 200kg', 'casa', 'mercado-livre', 12990, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_608544-MLA95710708832_102025-O.webp', 'https://meli.la/1tp6ndN', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('dispenser-detergente-3-em-1-porta-esponja-inox-2k7zvab', 'Dispenser de Detergente 3 em 1 com Porta Esponja Inox', 'cozinha', 'mercado-livre', 3677, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_976584-MLA117700205303_092026-O.webp', 'https://meli.la/2K7zVab', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('escova-eletrica-limpeza-deckcasa-jy-6010-3000mah-1zgljyw', 'Escova Elétrica de Limpeza DeckCasa JY-6010 3000mAh', 'casa', 'mercado-livre', 5999, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_Q_NP_824959-MLA99446279174_112025-O.webp', 'https://meli.la/1ZgLJYw', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('relogio-parede-led-digital-alarme-sensor-umidade-1xqqbhq', 'Relógio de Parede LED Digital Grande com Alarme e Sensor de Umidade/Temperatura', 'casa', 'mercado-livre', 12990, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_734116-MLA115349338737_072026-O.webp', 'https://meli.la/1xqqbhq', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('smart-tv-samsung-32-hd-led-ls32h5000-14xs4bv', 'Smart TV Samsung 32" HD LED LS32H5000', 'tecnologia', 'mercado-livre', 107379, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_896538-MLA118637745827_102026-O.webp', 'https://meli.la/14Xs4Bv', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('copo-termico-gigante-1-2l-inox-tampa-canudo-2i5yzng', 'Copo Térmico Gigante 1,2L Inox com Tampa e Canudo', 'cozinha', 'mercado-livre', 4899, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_763470-MLA115323351322_082026-O.webp', 'https://meli.la/2i5YznG', '2026-12-20T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Leva de 2 produtos do Mercado Livre (20/12/2026): os dois com o selo "MAIS COMPARTILHADO" na Central de Afiliados dele, links de afiliado gerados na Central no mesmo dia e dados lidos das páginas dos anúncios. Comissões EXIBIDAS no hub (16% e 5%) — registradas nos comentários e no Rastreador, NÃO lançadas na tabela commissions.
-- (1) Kit com 12 Toucas de Cetim Anti Frizz para Dormir Reutilizáveis (loja LOVEMAKE, MercadoLíder): R$ 29,99. Nota 4,8, 2.382 opiniões e +100 vendidos. Comissão de 16% exibida no hub. Foto real confirmada (WebP 484x500).
-- (2) Ventilador de Mesa Ventisol Turbo 30cm 52W 6 Pás (loja oficial Lojas MM): R$ 109,00 (preço "de" R$ 141,55). Nota 4,7, 14 opiniões e +1.000 vendidos. Comissão de 5% exibida no hub. Produto diferente dos ventiladores já cadastrados (teto com luz e Electrolux 40cm, ambos da Shopee). FOTO CORRIGIDA em 20/12/2026: a URL original na forma -F retornava o GIF placeholder "imagem indisponível" do ML; substituída pela foto real (og:image) reextraída do anúncio logado (WebP 316×500).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('kit-12-toucas-cetim-anti-frizz-dormir-reutilizaveis-2jf8z4y', 'Kit com 12 Toucas de Cetim Anti Frizz para Dormir Reutilizáveis', 'beleza', 'mercado-livre', 2999, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_668016-MLU77964185815_072024-O.webp', 'https://meli.la/2Jf8z4y', '2026-12-20T00:00:00-03:00', null, null, false, false, true),
  ('ventilador-mesa-ventisol-turbo-30cm-52w-6-pas-2n4gkpz', 'Ventilador de Mesa Ventisol Turbo 30cm 52W 6 Pás', 'casa', 'mercado-livre', 10900, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_795811-MLB117878035793_092026-O-ventilador-mesa-ventisol-turbo-30cm-52w.webp', 'https://meli.la/2n4gKpZ', '2026-12-20T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Leva de 1 produto da Shopee (20/12/2026): link de afiliado compartilhado pelo Kleyton no chat no mesmo dia. Comissão não exibida — fica "a confirmar", NÃO lançada na tabela commissions.
-- (1) Caixa de Som Torre Pulse SP518 2000W Bluetooth/LED Bivolt: R$ 938,31 — preço ANUNCIADO por ele ao compartilhar (41% de desconto). A página do anúncio não pôde ser lida nesta sessão (a Shopee recusou a leitura), então o preço fica como o anunciado, A CONFIRMAR. FOTO CORRIGIDA em 20/12/2026: entrou como CAPA ILUSTRATIVA KR (image_url null), mas a foto real do anúncio (torre preta com dois woofers e anéis de LED verdes, loja SelectKasa) foi recuperada do CDN oficial da Shopee — mesma foto usada na produção do vídeo do produto, arquivo local conferido byte a byte (MD5 igual). O preço segue A CONFIRMAR: a fonte da foto não confirmou os R$ 938,31. Produto diferente da única caixa de som já cadastrada (JBL Go 4, portátil). Ele escolheu esse produto pro carrossel de amanhã (21/12/2026).
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('caixa-som-torre-pulse-sp518-2000w-bluetooth-led-shopee-3qpbu7vxra', 'Caixa de Som Torre Pulse SP518 2000W Bluetooth/LED Bivolt', 'tecnologia', 'shopee', 93831, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820m3-mnx6v3u4prlw0e', 'https://s.shopee.com.br/3qPbU7VxRa', '2026-12-20T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Leva de 7 produtos do Mercado Livre (21/12/2026): lote 1 do Radar ML 50, links de afiliado REAIS do Kleyton gerados por ele na Central de Afiliados do ML e aprovados no chat no mesmo dia. Comissão não exibida — fica "a confirmar", NÃO lançada na tabela commissions.
-- Preços conferidos em fontes públicas em 21/12/2026 (a página do ML não pôde ser lida diretamente nesta sessão): Galaxy A07 R$ 1.589,00 (página do produto MLB54964804); Xbox Gift Card R$ 100,00 (valor de face); Kit 2 Refis Electrolux PE12 R$ 159,99 (página MLB44016982, preço "de" R$ 199,99); Bravecto 20-40kg R$ 216,47 (página MLB15982844, preço "de" R$ 263,99); SSD Kingston NV3 1TB R$ 1.109,00 (monitoramento de preços, 16/12/2026); Roku Streaming Stick HD R$ 189,91 (monitoramento de preços, dez/2026); Robô WAP W90 R$ 269,00 (monitoramento de preços, 19/12/2026).
-- Fotos: og:image/formato -O do CDN oficial do ML, validadas uma a uma (arquivo real, não é o GIF "imagem indisponível") e conferidas visualmente: A07 violeta, 2 refis Acqua Pure, caixa Bravecto 20-40kg, SSD NV3 SNV3S/1000G, kit Roku HD e robô WAP preto. EXCEÇÃO: o Xbox Gift Card entra SEM foto (image_url null = capa ilustrativa KR) — nenhuma foto mlstatic válida do cartão BR de R$ 100 foi localizada (a única candidata era do cartão de US$ 50); trocar quando a foto real for recuperada.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('smartphone-samsung-galaxy-a07-256gb-8gb-violeta-2nhmwzm', 'Smartphone Samsung Galaxy A07 256GB 8GB RAM Violeta', 'tecnologia', 'mercado-livre', 158900, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_765861-MLA95532186080_102025-O.webp', 'https://meli.la/2nHMWzm', '2026-12-21T00:00:00-03:00', null, null, false, false, true),
  ('xbox-cartao-presente-100-gift-card-digital-2zfacuv', 'Xbox Cartão Presente R$ 100 Gift Card Digital', 'games', 'mercado-livre', 10000, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_622449-MLA121722467684_122026-O.webp', 'https://meli.la/2ZFACuv', '2026-12-21T00:00:00-03:00', null, null, false, false, true),
  ('kit-2-refis-agua-electrolux-acqua-pure-pe12-1jtjk4h', 'Kit 2 Refis de Água Electrolux Acqua Pure PE12', 'casa', 'mercado-livre', 15999, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_764049-MLA114244626520_082026-O.webp', 'https://meli.la/1jTjK4h', '2026-12-21T00:00:00-03:00', null, null, false, false, true),
  ('bravecto-caes-20-40kg-1000mg-msd-1xq2fas', 'Bravecto Cães 20-40kg 1000mg MSD 1 Comprimido Mastigável', 'pet', 'mercado-livre', 21647, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_713073-MLA87288318879_072025-O.jpg', 'https://meli.la/1xq2FAs', '2026-12-21T00:00:00-03:00', null, null, false, false, true),
  ('ssd-kingston-nv3-1tb-m2-nvme-pcie-4-27t2pqr', 'SSD Kingston NV3 1TB M.2 NVMe PCIe 4.0', 'tecnologia', 'mercado-livre', 110900, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_2X_833639-MLA100380284238_122025-O.webp', 'https://meli.la/27t2Pqr', '2026-12-21T00:00:00-03:00', null, null, false, false, true),
  ('roku-streaming-stick-hd-controle-por-voz-2rny5z8', 'Roku Streaming Stick HD Controle por Voz', 'tecnologia', 'mercado-livre', 18991, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_979514-MLB114050783405_072026-O.webp', 'https://meli.la/2rnY5z8', '2026-12-21T00:00:00-03:00', null, null, false, false, true),
  ('robo-aspirador-wap-robot-w90-2n7qioh', 'Robô Aspirador WAP Robot W90 3 em 1', 'casa', 'mercado-livre', 26900, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_960906-MLB51835732900_102022-O-rob-aspirador-de-po-wap-robot-w90-30w-250ml-bivolt-preto.jpg', 'https://meli.la/2N7Qioh', '2026-12-21T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Em 24/12/2026: Luminária LED Bastão do TikTok Shop (link dele lido da
-- página real do anúncio: R$ 23,99, de R$ 60,00; nota 4,7; 38,6 mil
-- vendidos). Comissão não exibida na página — fica "a confirmar".
-- Link do TikTok Shop vence em 100 dias: 03/04/2027.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('luminaria-led-bastao-recarregavel-magnetica-touch', 'Luminária LED Bastão Recarregável Magnética Touch com Controle Remoto', 'casa', 'tiktok-shop', 2399, '', '[]'::jsonb, '[]'::jsonb, 'https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/3ea64160a38c475897eed77725db968d~tplv-aphluv4xwc-resize-webp:630:630.webp', 'https://vt.tiktok.com/ZS9a3DXdT79AB-FMzQz/', '2026-12-24T00:00:00-03:00', '2027-04-03T00:00:00-03:00', null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Lote de 9 produtos (26/12/2026): links de afiliado do próprio Kleyton,
-- compartilhados por ele no chat e aprovados ("cadastra todos").
-- 5 do TikTok Shop: Regata Machão Black R$ 31,15 (de R$ 59,90; nota 4,2;
-- 392 vendidos; MANU BELLA STORE); Kit 3 Camisetas Premium R$ 79,96
-- (nota 4,4; 1,4 mil vendidos; V.A Store Exclusive); Body Splash GOAT
-- 200ml R$ 54,90 (de R$ 77,90; nota 4,8; 50,2 mil vendidos; Barbour's
-- Beauty); Squishy LED R$ 29,99 (de R$ 31,99; nota 4,5; 526 vendidos;
-- SRDIGITALSTORY); Conjunto de Linho Men Story R$ 117,00 (de R$ 149,00;
-- nota 4,7; 3 mil vendidos; Men Story Basic). Links do TikTok Shop
-- vencem em 100 dias: 05/04/2027.
-- 4 do Mercado Livre: Lattafa Asad ELIXIR 100ml R$ 150,00 (nota 4,8;
-- +10 mil vendidos; LEONARDODANTAS672) — produto DIFERENTE do Asad
-- Bourbon já cadastrado; Caneca Térmica LUMAI Caraíva 350ml R$ 75,54
-- (de R$ 139,90; nota 4,9; +100 vendidos; loja oficial Lumai, FULL);
-- Club de Nuit Intense Armaf 105ml R$ 251,16 (de R$ 299,00; nota 4,9;
-- +10 mil vendidos; KID'S LIFE, FULL); Club 6 Voyage Eudora 95ml
-- R$ 106,52 (nota 4,8; +100 mil vendidos; FULL; preço riscado não
-- confirmado no cartão).
-- Fotos reais validadas uma a uma (TikTok: CDN ibyteimg, forma limpa
-- sem assinatura; ML: forma -O do CDN oficial, conferidas visualmente).
-- Comissões não exibidas — ficam "a confirmar", NÃO lançadas na
-- tabela commissions.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('regata-machao-masculina-algodao-estampada-black', 'Camiseta Regata Machão Masculina Algodão Estampada Black Camisa Cavada Estilo Moderno Tendência Presente Natal', 'moda', 'tiktok-shop', 3115, '', '[]'::jsonb, '[]'::jsonb, 'https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/805d7ba6904a4dd28c9fdca898348e7b~tplv-aphluv4xwc-resize-webp:630:630.webp', 'https://vt.tiktok.com/ZS9mLY8KmAFVj-isrNr/', '2026-12-26T00:00:00-03:00', '2027-04-05T00:00:00-03:00', null, false, false, true),
  ('kit-3-camisetas-masculina-premium-algodao-p-ao-g5', 'Kit 3 Camisetas Masculina Premium Várias Cores 100% Algodão Fio 30.1 Básica Oferta Temos do P ao G5 PLUS SIZE', 'moda', 'tiktok-shop', 7996, '', '[]'::jsonb, '[]'::jsonb, 'https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/3ee3c09b15f14417b826f3012fd01042~tplv-aphluv4xwc-resize-webp:800:800.webp', 'https://vt.tiktok.com/ZS9mLYPPkCUJJ-pWqcu/', '2026-12-26T00:00:00-03:00', '2027-04-05T00:00:00-03:00', null, false, false, true),
  ('body-splash-intense-goat-matheus-ueta-200ml', 'Body Splash Intense GOAT by Matheus Ueta 200ml Barbours', 'beleza', 'tiktok-shop', 5490, '', '[]'::jsonb, '[]'::jsonb, 'https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/deaca08d86134fccb3685f7e81b42749~tplv-aphluv4xwc-resize-webp:800:800.webp', 'https://vt.tiktok.com/ZS9mLYVsXxFtq-7KHds/', '2026-12-26T00:00:00-03:00', '2027-04-05T00:00:00-03:00', null, false, false, true),
  ('squishy-brinquedo-apertar-sensorial-luz-led-glitter', 'Squishy Brinquedo De Apertar Sensorial Com Luz Led Pisca Glitter', 'brinquedos', 'tiktok-shop', 2999, '', '[]'::jsonb, '[]'::jsonb, 'https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/168cda8f6c0d4d63a00312653195a8ad~tplv-aphluv4xwc-resize-webp:800:800.webp', 'https://vt.tiktok.com/ZS9mLYpYMPEL5-hJ674/', '2026-12-26T00:00:00-03:00', '2027-04-05T00:00:00-03:00', null, false, false, true),
  ('conjunto-linho-premium-masculino-camisa-bermuda-men-story', 'Men Story Conjunto de Linho Premium Masculino Camisa Manga Curta + Bermuda Gola Clássica Botões Naturais Casual Verão Off White', 'moda', 'tiktok-shop', 11700, '', '[]'::jsonb, '[]'::jsonb, 'https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/9e9df674ae544967a3868979025ddf4d~tplv-aphluv4xwc-resize-webp:800:1066.webp', 'https://vt.tiktok.com/ZS9mLY4bFtgcg-RKPqM/', '2026-12-26T00:00:00-03:00', '2027-04-05T00:00:00-03:00', null, false, false, true),
  ('perfume-arabe-lattafa-asad-elixir-masculino-100ml-1cv4sk5', 'Perfume Árabe Lattafa Asad Elixir Masculino 100ml Original', 'beleza', 'mercado-livre', 15000, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_914308-MLA122045308254_122026-O.webp', 'https://meli.la/1Cv4sK5', '2026-12-26T00:00:00-03:00', null, null, false, false, true),
  ('caneca-termica-cafe-lumai-caraiva-350ml-2ug5nh1', 'Caneca Térmica de Café LUMAI Caraíva 350 ml Branca - Aço Inox 304 com Parede Dupla e Isolamento a Vácuo, Tampa Antivazamento e Alça Estilo Madeira', 'cozinha', 'mercado-livre', 7554, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_939081-MLA111696791476_062026-O.webp', 'https://meli.la/2UG5NH1', '2026-12-26T00:00:00-03:00', null, null, false, false, true),
  ('perfume-club-de-nuit-intense-armaf-edt-105ml-1ic7p8u', 'Perfume Club De Nuit Intense Da Armaf Edt 105ml Masculino', 'beleza', 'mercado-livre', 25116, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_863486-MLB114945658162_082026-O.webp', 'https://meli.la/1ic7p8u', '2026-12-26T00:00:00-03:00', null, null, false, false, true),
  ('club-6-voyage-desodorante-colonia-95ml-2mvwanp', 'Club 6 Voyage Desodorante Colônia 95ml', 'beleza', 'mercado-livre', 10652, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_888890-MLA109484188480_042026-O.webp', 'https://meli.la/2mVWAnP', '2026-12-26T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Lote 27/12/2026 — 5 Shopee "fortes" escolhidos pelo Kleyton dos 8
-- links que ele mandou em 26/12 (o 6º do lote, Capa de Telefone à
-- Prova D'água para Banheiro com Bluetooth, ficou PENDENTE: a foto
-- real do anúncio parou de responder no CDN da Shopee — 404 nas duas
-- formas — e nenhuma outra rota entregou a foto; entra quando a foto
-- voltar ou ele mandar print). Links de afiliado dele gerados no
-- painel da Shopee em 27/12/2026. Preços conferidos nos anúncios em
-- 26/12/2026: JBL Triaxial R$ 319,00 (R$ 303,05 no Pix; nota 4,8;
-- 427 vendidos); Bicicleta Nathor Aro 12 R$ 237,50 no Pix
-- (R$ 249,99 no cartão; nota 4,9; 481 vendidos); Livro Mulheres com
-- Deus R$ 16,60 (de R$ 39,90; nota 5,0; +200 mil vendidos);
-- Macaquinho Blackout Blends R$ 44,99 (de R$ 47,99; nota 4,9; 155
-- vendidos); Câmera JL PROTEC 4K R$ 168,15 no Pix (R$ 176,99 no
-- cartão; nota 4,9; +20 mil vendidos). Fotos reais validadas (HTTP
-- 200, JPEG). Comissões não exibidas no painel — ficam "a
-- confirmar", NÃO lançadas na tabela commissions.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('alto-falante-triaxial-jbl-multisystem-6trms80-a00pyau5rq', 'Par Alto Falante Triaxial JBL Multisystem 6TRMS80 6 Pol 160W RMS', 'automotivo', 'shopee', 31900, '', '[]'::jsonb, '[]'::jsonb, 'https://cf.shopee.com.br/file/br-11134207-81z1k-mgjfhz2sq8zrd2', 'https://s.shopee.com.br/A00PYau5RQ', '2026-12-27T00:00:00-03:00', null, null, false, false, true),
  ('bicicleta-infantil-nathor-aro-12-aajpktts6t', 'Bicicleta Infantil Nathor Aro 12', 'brinquedos', 'shopee', 23750, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-7r98o-md4nw4kyc1f6ef', 'https://s.shopee.com.br/AAJpkttS6T', '2026-12-27T00:00:00-03:00', null, null, false, false, true),
  ('livro-mulheres-com-deus-365-dias-de-fe-auwg9vsbqz', 'Livro Mulheres com Deus — 365 Dias de Fé Devocional', 'papelaria', 'shopee', 1660, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-7rdxz-mc9mb2wz7xjld0', 'https://s.shopee.com.br/AUwg9VsBQZ', '2026-12-27T00:00:00-03:00', null, null, false, false, true),
  ('macaquinho-fitness-alcinha-blackout-blends-9kkilmwcnm', 'Macaquinho Fitness de Alcinha Blackout Zero Transparência Blends Fitness', 'moda', 'shopee', 4499, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820lo-mto5tu9if6dd50', 'https://s.shopee.com.br/9KkilMwcnM', '2026-12-27T00:00:00-03:00', null, null, false, false, true),
  ('camera-seguranca-jl-protec-4k-8mp-2-lentes-w9kf9bufh', 'Câmera de Segurança JL PROTEC 4K 8MP 2 Lentes WiFi 355°', 'tecnologia', 'shopee', 16815, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134201-81ztc-mj6htjflukg333', 'https://s.shopee.com.br/W9KF9BuFH', '2026-12-27T00:00:00-03:00', null, null, false, false, true),
  ('conjunto-lingerie-tule-coracao-bordado-anabella-9pgzu3ffhg', 'Conjunto Lingerie Sutiã Calcinha Fio Tule Transparente Coração Bordado Anabella', 'moda', 'shopee', 3590, '', '[]'::jsonb, '[]'::jsonb, 'https://cf.shopee.com.br/file/br-11134207-820lx-mnld6dnwqgw2c9', 'https://s.shopee.com.br/9pgzU3FfHg', '2026-12-27T00:00:00-03:00', null, null, false, false, true),
  ('macaquinho-feminino-tecido-alfaiataria-rl-modas-9fnzhkgicf', 'Macaquinho Feminino Tecido Alfaiataria Coleção Nova RL Modas', 'moda', 'shopee', 14380, '', '[]'::jsonb, '[]'::jsonb, 'https://cf.shopee.com.br/file/br-11134207-7r98o-mdnkxh8mjb2p07', 'https://s.shopee.com.br/9fNZHkGIcf', '2026-12-27T00:00:00-03:00', null, null, false, false, true),
  ('conjunto-plus-size-renda-tule-paris-anabella-9v495rgvxe', 'Conjunto Plus Size Calcinha e Sutiã Renda e Tule Paris Anabella', 'moda', 'shopee', 3690, '', '[]'::jsonb, '[]'::jsonb, 'https://cf.shopee.com.br/file/br-11134207-7r98o-m7tdrxisbc7o03', 'https://s.shopee.com.br/9V495RGvxe', '2026-12-27T00:00:00-03:00', null, null, false, false, true),
  ('kit-10-marmitas-potes-750ml-travas-bpa-free-3ltvqtm7ij', 'Kit 10 Marmitas Potes 750ml com Travas Laterais BPA Free', 'cozinha', 'shopee', 3800, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820l4-mrzweol0dfk5ee', 'https://s.shopee.com.br/3LTVqTM7iJ', '2026-12-27T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Arranhador Pet Charm (TikTok Shop) cadastrado em 28/12/2026 com o link de
-- afiliado gerado pelo Kleyton no app (Dia 6). O link resolve para o anuncio
-- 'Carpete Adesivado Arranhador Premium...' da Pet Charm: R$ 16,99
-- (de R$ 34,99, -51 por cento), 4,6 estrelas (251 avaliacoes), 44,8 mil vendidos,
-- frete gratis - dados do cartao de compartilhamento do proprio link e do
-- ranking publico do TikTok Shop BR. Foto: imagem de compartilhamento do
-- anuncio (tiktokcdn). Comissao a confirmar. Link vence em 100 dias.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('carpete-adesivado-arranhador-gato-protetor-sofa-cama-box', 'Carpete Adesivado Arranhador Premium para Gatos Protetor de Sofá e Cama Box - Alta Qualidade', 'pet', 'tiktok-shop', 1699, '', '[]'::jsonb, '[]'::jsonb, 'https://p16-latam-linkshare-image-sg.tiktokcdn.com/tos-alisg-i-7pdue4nx4k-sg/1b2d70f66e0374520a1e3a9a3123e6e88a6b2c0ec19f3a7a719dbf492f8d36cd~tplv-7pdue4nx4k-1.png', 'https://vt.tiktok.com/ZS9mMcSVA4qJ2-kVSwF/', '2026-12-28T00:00:00-03:00', '2027-04-07T00:00:00-03:00', null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Mini Ventilador de Mesa USB (TikTok Shop) cadastrado em 28/12/2026 com o
-- link de afiliado gerado pelo Kleyton no app (produto do video #ELE-01).
-- Anuncio da RIOMAR SHOP: R$ 29,12 (de R$ 69,33, -58 por cento), nota 4,5
-- (41 avaliacoes), 386 vendidos, frete gratis - dados lidos do anuncio real
-- em 28/12/2026. Foto real do anuncio (ibyteimg, forma limpa sem assinatura).
-- Comissao a confirmar. Link vence em 100 dias.
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('mini-ventilador-mesa-usb-recarregavel-portatil', 'Mini Ventilador de Mesa USB Recarregável Portátil', 'tecnologia', 'tiktok-shop', 2912, '', '[]'::jsonb, '[]'::jsonb, 'https://p16-oec-va.ibyteimg.com/tos-maliva-i-o3syd03w52-us/3e463c6d4d5f4857a494d8477b3cf856~tplv-o3syd03w52-resize-webp:800:800.webp', 'https://vt.tiktok.com/ZS9mM3Fs6kcCv-rdjBw/', '2026-12-28T00:00:00-03:00', '2027-04-07T00:00:00-03:00', null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Lojinha ML (perfil de afiliado dele) cadastrada em 28/12/2026: 26 produtos
-- novos com link meli.la dele, preco do card da lojinha e foto real do anuncio
-- (mlstatic, forma -O, validada). Comissao a confirmar (o card nao exibe).
-- Massageador Deep 3D (meli.la/1v5iUM6) e Kit Mochila Escolar (meli.la/2bUvjST)
-- ficaram PENDENTES: foto real sem URL de origem localizada.
-- 1. Biquíni Preto Cortininha Asa Delta com Detalhe Dourado — R$ 25,90 — https://meli.la/1iv4STF
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('biquini-preto-cortininha-asa-delta-detalhe-dourado-1iv4stf', 'Biquíni Preto Cortininha Asa Delta com Detalhe Dourado', 'moda', 'mercado-livre', 2590, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_912925-MLB121462259971_112026-O.jpg', 'https://meli.la/1iv4STF', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 2. Lixeira Inteligente Automática com Sensor Recarregável Anti Odor 16L — R$ 69,99 — https://meli.la/2TFkGzr
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('lixeira-inteligente-automatica-sensor-recarregavel-16l-2tfkgzr', 'Lixeira Inteligente Automática com Sensor Recarregável Anti Odor 16L', 'casa', 'mercado-livre', 6999, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_765803-MLA112010174337_052026-O.webp', 'https://meli.la/2TFkGzr', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 3. Macacão Fitness Forrado Feminino Longo em Suplex Academia — R$ 71,90 — https://meli.la/2NHXVV6
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('macacao-fitness-forrado-feminino-longo-suplex-2nhxvv6', 'Macacão Fitness Forrado Feminino Longo em Suplex Academia', 'academia', 'mercado-livre', 7190, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_651223-MLB120362401346_112026-O.webp', 'https://meli.la/2NHXVV6', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 4. Climatizador Ar Frio Portátil Kht Umidificador 20 Litros — R$ 784,87 — https://meli.la/2nkQ3Bk
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('climatizador-ar-frio-portatil-kht-umidificador-20-litros-2nkq3bk', 'Climatizador Ar Frio Portátil Kht Umidificador 20 Litros', 'casa', 'mercado-livre', 78487, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_700537-MLB119019987903_102026-O-climatizador-ar-frio-portatil-kht-umidificador-20-litros.webp', 'https://meli.la/2nkQ3Bk', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 5. Kit Material Escolar Completo Lápis Cor Canetas Marca Texto — R$ 34,90 — https://meli.la/1sjF42n
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('kit-material-escolar-completo-lapis-cor-canetas-1sjf42n', 'Kit Material Escolar Completo Lápis Cor Canetas Marca Texto', 'papelaria', 'mercado-livre', 3490, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_725142-MLB118840897811_102026-O.webp', 'https://meli.la/1sjF42n', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 6. Chaleira de Vidro Tampa de Bambu com Filtro Infusor Inox — R$ 23,90 — https://meli.la/1zmpugv
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('chaleira-vidro-tampa-bambu-filtro-infusor-inox-1zmpugv', 'Chaleira de Vidro Tampa de Bambu com Filtro Infusor Inox', 'cozinha', 'mercado-livre', 2390, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_835788-MLA119416092810_112026-O.webp', 'https://meli.la/1zmpugv', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 7. Kit Banheiro 3 Peças Tapete Bolinha Antiderrapante Premium — R$ 84,90 — https://meli.la/2Qcejdg
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('kit-banheiro-3-pecas-tapete-bolinha-antiderrapante-2qcejdg', 'Kit Banheiro 3 Peças Tapete Bolinha Antiderrapante Premium', 'casa', 'mercado-livre', 8490, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_755808-MLB105957065088_022026-O-kit-banheiro-3-pecas-tapete-bolinha-antiderrapante-premium.webp', 'https://meli.la/2Qcejdg', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 8. Body Maiô Luxo com Bojo Removível Praia Piscina — R$ 49,99 — https://meli.la/1p8EHXB
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('body-maio-luxo-bojo-removivel-praia-piscina-1p8ehxb', 'Body Maiô Luxo com Bojo Removível Praia Piscina', 'moda', 'mercado-livre', 4999, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_820510-MLB104653318273_012026-O-body-mai-luxo-com-bojo-removivel-praia-piscina.webp', 'https://meli.la/1p8EHXB', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 10. Porta Condimentos 12 Potes Giratório WoW World Of Wonders — R$ 63,90 — https://meli.la/2H56TEV
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('porta-condimentos-12-potes-giratorio-wow-2h56tev', 'Porta Condimentos 12 Potes Giratório WoW World Of Wonders', 'cozinha', 'mercado-livre', 6390, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_970602-MLA110408104740_052026-O.webp', 'https://meli.la/2H56TEV', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 11. Jogo de Panela Cerâmica Antiaderente 5 Peças Tampa Silicone Indução — R$ 278,99 — https://meli.la/2mWMrds
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('jogo-panela-ceramica-antiaderente-5-pecas-inducao-2mwmrds', 'Jogo de Panela Cerâmica Antiaderente 5 Peças Tampa Silicone Indução', 'cozinha', 'mercado-livre', 27899, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_621118-MLB109277885270_042026-O.webp', 'https://meli.la/2mWMrds', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 12. Kit 4 Short Feminino Social Cintura Alta — R$ 330,00 — https://meli.la/1zuPy6J
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('kit-4-short-feminino-social-cintura-alta-1zupy6j', 'Kit 4 Short Feminino Social Cintura Alta', 'moda', 'mercado-livre', 33000, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_945746-MLB110683841452_052026-O.webp', 'https://meli.la/1zuPy6J', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 14. Top Puma Original Feminino Alta Sustentação Academia — R$ 45,99 — https://meli.la/2wkaC2o
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('top-puma-original-feminino-alta-sustentacao-2wkac2o', 'Top Puma Original Feminino Alta Sustentação Academia', 'academia', 'mercado-livre', 4599, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_899152-MLB113410235826_072026-O-top-puma-original-feminino-alta-sustentaco-academia-fitness-preto-lisa-p-36-38.webp', 'https://meli.la/2wkaC2o', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 15. Chinelo Sandália Kenner Nk6 Pro Original c/ Nota Fiscal — R$ 139,11 — https://meli.la/2UzLfQo
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('chinelo-sandalia-kenner-nk6-pro-original-2uzlfqo', 'Chinelo Sandália Kenner Nk6 Pro Original c/ Nota Fiscal', 'moda', 'mercado-livre', 13911, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_811257-MLB110056224920_042026-O.webp', 'https://meli.la/2UzLfQo', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 16. Armário de Cozinha Completa Aéreo 7 Portas e 2 Gavetas — R$ 425,90 — https://meli.la/32C8cK5
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('armario-cozinha-completa-aereo-7-portas-2-gavetas-32c8ck5', 'Armário de Cozinha Completa Aéreo 7 Portas e 2 Gavetas', 'casa', 'mercado-livre', 42590, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_720684-MLA99386192146_112025-O.webp', 'https://meli.la/32C8cK5', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 17. Kit Cobre Leito Colcha King 3 Peças Boutis Dupla Face — R$ 119,89 — https://meli.la/27FTEEq
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('kit-cobre-leito-colcha-king-3-pecas-boutis-27fteeq', 'Kit Cobre Leito Colcha King 3 Peças Boutis Dupla Face', 'casa', 'mercado-livre', 11989, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_853977-MLA107443050841_022026-O.webp', 'https://meli.la/27FTEEq', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 18. Jogo de 6 Copos de Vidro Alto 300ml Quadrado — R$ 38,90 — https://meli.la/2EXsPxN
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('jogo-6-copos-vidro-alto-300ml-quadrado-2exspxn', 'Jogo de 6 Copos de Vidro Alto 300ml Quadrado', 'cozinha', 'mercado-livre', 3890, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_949870-MLA100122501681_122025-O.webp', 'https://meli.la/2EXsPxN', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 19. Kit 8 Peças de Roupa Conjunto Infantil Menino Verão — R$ 99,90 — https://meli.la/1FreXWv
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('kit-8-pecas-roupa-conjunto-infantil-menino-verao-1frexwv', 'Kit 8 Peças de Roupa Conjunto Infantil Menino Verão', 'moda', 'mercado-livre', 9990, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_976107-MLB109377301819_032026-O.webp', 'https://meli.la/1FreXWv', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 20. Porta Utensílios Bancada Porta Talheres Cozinha — R$ 38,00 — https://meli.la/2uWwm4g
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('porta-utensilios-bancada-porta-talheres-cozinha-2uwwm4g', 'Porta Utensílios Bancada Porta Talheres Cozinha', 'cozinha', 'mercado-livre', 3800, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_Q_NP_2X_603651-MLB116423411007_082026-O-porta-utensilios-bancada-porta-talheres-cozinha-bancada.webp', 'https://meli.la/2uWwm4g', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 21. Jogo de Panelas Antiaderentes 10 Peças Baunilha Nacional — R$ 229,90 — https://meli.la/2dtEWF2
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('jogo-panelas-antiaderentes-10-pecas-baunilha-2dtewf2', 'Jogo de Panelas Antiaderentes 10 Peças Baunilha Nacional', 'cozinha', 'mercado-livre', 22990, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_897550-MLA111138894183_052026-O.webp', 'https://meli.la/2dtEWF2', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 22. Soprador de Folhas e Resíduos Elétrico 2000w The Black Tools — R$ 184,89 — https://meli.la/25NQF8E
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('soprador-folhas-eletrico-2000w-the-black-tools-25nqf8e', 'Soprador de Folhas e Resíduos Elétrico 2000w The Black Tools', 'ferramentas', 'mercado-livre', 18489, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_807807-MLA115106682262_082026-O.webp', 'https://meli.la/25NQF8E', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 23. Lustre Teto Led Pendente Moderno Sala Quarto Cozinha — R$ 159,99 — https://meli.la/1U4Kep6
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('lustre-teto-led-pendente-moderno-1u4kep6', 'Lustre Teto Led Pendente Moderno Sala Quarto Cozinha', 'casa', 'mercado-livre', 15999, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_Q_NP_2X_818733-MLB100990699182_122025-O-lustre-teto-led-pendente-moderno-para-sala-quarto-cozinha-127220v-dourado.webp', 'https://meli.la/1U4Kep6', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 24. O Boticário Floratta My Blue Deo-Colônia 75ml — R$ 110,00 — https://meli.la/1FXmLiv
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('boticario-floratta-my-blue-deo-colonia-75ml-1fxmliv', 'O Boticário Floratta My Blue Deo-Colônia 75ml', 'beleza', 'mercado-livre', 11000, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_731309-MLA119240968960_112026-O.webp', 'https://meli.la/1FXmLiv', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 25. Sabonete em Barra Natura Tododia Maçã Caramelada e Baunilha 5un 90g — R$ 30,01 — https://meli.la/2qJ9G6R
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('sabonete-barra-natura-tododia-maca-caramelada-baunilha-2qj9g6r', 'Sabonete em Barra Natura Tododia Maçã Caramelada e Baunilha 5un 90g', 'beleza', 'mercado-livre', 3001, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_868079-MLA99925997663_112025-O.webp', 'https://meli.la/2qJ9G6R', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 26. Mochila Feminina Bolsa Escolar Reforçada c/ Pompom — R$ 44,97 — https://meli.la/2Dfjc8D
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('mochila-feminina-bolsa-escolar-reforcada-pompom-2dfjc8d', 'Mochila Feminina Bolsa Escolar Reforçada c/ Pompom', 'moda', 'mercado-livre', 4497, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_704680-MLA99608147674_122025-O.webp', 'https://meli.la/2Dfjc8D', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 27. Kit 6 Copos Oca Nadir 300ml Vidro para Água e Suco — R$ 27,41 — https://meli.la/1bZ3twq
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('kit-6-copos-oca-nadir-300ml-vidro-1bz3twq', 'Kit 6 Copos Oca Nadir 300ml Vidro para Água e Suco', 'cozinha', 'mercado-livre', 2741, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_613276-MLA99575853630_122025-O.webp', 'https://meli.la/1bZ3twq', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 28. Lápis de Cor Faber-Castell Kit c/ 24 Cores + 4 Tons Pastel — R$ 39,99 — https://meli.la/2nVGMET
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('lapis-cor-faber-castell-24-cores-4-tons-pastel-2nvgmet', 'Lápis de Cor Faber-Castell Kit c/ 24 Cores + 4 Tons Pastel', 'papelaria', 'mercado-livre', 3999, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_Q_NP_2X_830858-MLA99586540636_122025-O.webp', 'https://meli.la/2nVGMET', '2026-12-28T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();

-- Lote papelaria da lojinha ML de 29/12/2026 (13 produtos novos, links que ele mandou;
-- preços do card da lojinha, fotos reais mlstatic forma -O validadas uma a uma).
-- 1. Caderno São Paulo FC 10 Matérias 160 Folhas Oficial Credeal — R$ 43,39 — https://meli.la/1iNDcr3
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('caderno-sao-paulo-fc-10-materias-160-folhas-oficial-credeal-1indcr3', 'Caderno São Paulo FC 10 Matérias 160 Folhas Oficial Credeal', 'papelaria', 'mercado-livre', 4339, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_989362-MLB115259207510_082026-O-caderno-sao-paulo-fc-10-materias-160-folhas-oficial-credeal.webp', 'https://meli.la/1iNDcr3', '2026-12-29T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 2. Caderno Spiral 10 Matérias Louco Por Ti Corinthians Timão Preto/Cinza — R$ 53,67 — https://meli.la/1xg8d4U
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('caderno-spiral-10-materias-louco-por-ti-corinthians-timao-preto-cinza-1xg8d4u', 'Caderno Spiral 10 Matérias Louco Por Ti Corinthians Timão Preto/Cinza', 'papelaria', 'mercado-livre', 5367, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_653859-MLA103734899906_012026-O.webp', 'https://meli.la/1xg8d4U', '2026-12-29T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 3. Caderno 10 Matérias 200 Folhas GTA 6 Capa Adesivada — R$ 48,00 — https://meli.la/1PwMgZ1
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('caderno-10-materias-200-folhas-gta-6-capa-adesivada-1pwmgz1', 'Caderno 10 Matérias 200 Folhas GTA 6 Capa Adesivada', 'papelaria', 'mercado-livre', 4800, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_901420-MLB120464067516_112026-O-caderno-10-materias-200-fls-gta-6-capa-adesivada.webp', 'https://meli.la/1PwMgZ1', '2026-12-29T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 4. Kit 6 Marca Texto Cores Pastel BRW Escolar — R$ 19,00 — https://meli.la/2m37fXW
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('kit-6-marca-texto-cores-pastel-brw-escolar-2m37fxw', 'Kit 6 Marca Texto Cores Pastel BRW Escolar', 'papelaria', 'mercado-livre', 1900, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_852303-MLB117160689725_092026-O-kit-6-marca-texto-cores-pastel-brw-escolar-estudo-empresas.webp', 'https://meli.la/2m37fXW', '2026-12-29T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 5. Caderno 10 Matérias 160 Folhas Palmeiras Oficial Credeal — R$ 43,39 — https://meli.la/2VJFFKT
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('caderno-10-materias-160-folhas-palmeiras-oficial-credeal-2vjffkt', 'Caderno 10 Matérias 160 Folhas Palmeiras Oficial Credeal', 'papelaria', 'mercado-livre', 4339, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_746110-MLB116246301187_082026-O-caderno-10-materias-160-folhas-palmeiras-oficial-credeal.webp', 'https://meli.la/2VJFFKT', '2026-12-29T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 6. Caderno 20 Matérias 400 Folhas Neymar Jr — R$ 68,00 — https://meli.la/1Y2a2mn
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('caderno-20-materias-400-folhas-neymar-jr-1y2a2mn', 'Caderno 20 Matérias 400 Folhas Neymar Jr', 'papelaria', 'mercado-livre', 6800, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_770675-MLB122601236297_112026-O-caderno-20-materias-400-folhas-neymar-jr.webp', 'https://meli.la/1Y2a2mn', '2026-12-29T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 7. Caderno 10 Matérias 200 Folhas Jujutsu Kaisen — R$ 55,00 — https://meli.la/2Gup5qQ
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('caderno-10-materias-200-folhas-jujutsu-kaisen-2gup5qq', 'Caderno 10 Matérias 200 Folhas Jujutsu Kaisen', 'papelaria', 'mercado-livre', 5500, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_868546-MLB121243811179_112026-O-caderno-de-10-materias-com-200-folhas-jujutsu-kaisen.webp', 'https://meli.la/2Gup5qQ', '2026-12-29T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 8. Kit Marca-Texto Masterprint MP612 6 Neon e 6 Tons Pastel — R$ 20,99 — https://meli.la/1vxvXKW
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('kit-marca-texto-masterprint-mp612-6-neon-e-6-tons-pastel-1vxvxkw', 'Kit Marca-Texto Masterprint MP612 6 Neon e 6 Tons Pastel', 'papelaria', 'mercado-livre', 2099, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_911081-MLA99839521763_112025-O.webp', 'https://meli.la/1vxvXKW', '2026-12-29T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 9. Caderno Universitário Santos 10 Matérias 160 Folhas Tilibra — R$ 52,90 — https://meli.la/1HoXtoh
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('caderno-universitario-santos-10-materias-160-folhas-tilibra-1hoxtoh', 'Caderno Universitário Santos 10 Matérias 160 Folhas Tilibra', 'papelaria', 'mercado-livre', 5290, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_773135-MLB114872333946_082026-O-caderno-univ-santos-10-materias-160-folhas-escolar-tilibra.webp', 'https://meli.la/1HoXtoh', '2026-12-29T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 10. Caderno 10 Matérias 200 Folhas Fortnite Capa Adesivada — R$ 48,00 — https://meli.la/1iGbojR
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('caderno-10-materias-200-folhas-fortnite-capa-adesivada-1igbojr', 'Caderno 10 Matérias 200 Folhas Fortnite Capa Adesivada', 'papelaria', 'mercado-livre', 4800, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_892646-MLB123070310861_122026-O-caderno-10-materias-200-fls-fortnite-capa-adesivada.webp', 'https://meli.la/1iGbojR', '2026-12-29T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 11. Caderno Lilo e Stitch 10 Matérias — R$ 46,55 — https://meli.la/2PhonJX
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('caderno-lilo-e-stitch-10-materias-2phonjx', 'Caderno Lilo e Stitch 10 Matérias', 'papelaria', 'mercado-livre', 4655, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_760465-MLB119518376318_112026-O-caderno-lilo-e-stitch-10-materias.webp', 'https://meli.la/2PhonJX', '2026-12-29T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 12. Caderno Lilo & Stitch Capa Dura 1, 10 ou 20 Matérias — R$ 71,25 — https://meli.la/1Kymq2s
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('caderno-lilo-stitch-capa-dura-1-10-ou-20-materias-1kymq2s', 'Caderno Lilo & Stitch Capa Dura 1, 10 ou 20 Matérias', 'papelaria', 'mercado-livre', 7125, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_701376-MLB119499686402_112026-O-caderno-lilo-stitch-1-10-ou-20-materias-capa-dura.webp', 'https://meli.la/1Kymq2s', '2026-12-29T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 13. Caderno 10 Matérias 200 Folhas Lilo & Stitch — R$ 55,00 — https://meli.la/2286ar5
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('caderno-10-materias-200-folhas-lilo-stitch-2286ar5', 'Caderno 10 Matérias 200 Folhas Lilo & Stitch', 'papelaria', 'mercado-livre', 5500, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_730033-MLB119523288322_112026-O-caderno-de-10-materias-com-200-folhas-lilo-stitch.webp', 'https://meli.la/2286ar5', '2026-12-29T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 14. Jogo de Panelas Ecoglide Indução Antiaderente Cerâmica 10 Peças Baunilha — R$ 364,90 — https://meli.la/2am5WDj
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('jogo-de-panelas-ecoglide-inducao-antiaderente-ceramica-10-pecas-baunilha-2am5wdj', 'Jogo de Panelas Ecoglide Indução Antiaderente Cerâmica 10 Peças Baunilha', 'cozinha', 'mercado-livre', 36490, '', '[]'::jsonb, '[]'::jsonb, 'https://http2.mlstatic.com/D_NQ_NP_896529-MLA98735006295_112025-O.webp', 'https://meli.la/2am5WDj', '2026-12-29T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
-- 15. Vestido Saia Rodada Alcinha Franzido Lateral — R$ 39,99 — https://s.shopee.com.br/5AvDMWzQSg
insert into public.products
  (id, name, category, platform, price_cents, description, highlights, tags,
   image_url, affiliate_url, affiliate_link_created_at, affiliate_link_expires_at,
   compare_group, featured, deal_of_day, published)
values
  ('vestido-saia-rodada-alcinha-franzido-lateral-5avdmwzqsg', 'Vestido Saia Rodada Alcinha Franzido Lateral', 'moda', 'shopee', 3999, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820lj-munnd3tvre9v5c', 'https://s.shopee.com.br/5AvDMWzQSg', '2026-12-29T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
