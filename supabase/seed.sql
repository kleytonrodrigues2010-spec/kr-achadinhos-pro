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
  ('kit-esmaltes-mais-vendidos-risque', 'Kit Esmaltes Mais Vendidos Risqué', 'beleza', 'tiktok-shop', 3190, '', '[]'::jsonb, '[]'::jsonb, null, 'https://vt.tiktok.com/ZS95WhdL42t7T-9As2b/', '2026-12-10T00:00:00-03:00', '2027-03-20T00:00:00-03:00', null, false, false, true),
  ('perfumes-brand-collection-25ml', 'Perfumes Brand Collection 25 ml', 'beleza', 'tiktok-shop', 5512, '', '[]'::jsonb, '[]'::jsonb, null, 'https://vt.tiktok.com/ZS95Wh8sUKaSD-nkWnc/', '2026-12-10T00:00:00-03:00', '2027-03-20T00:00:00-03:00', null, false, false, true),
  ('kit-decant-os-mais-vendidos', 'KIT DECANT - OS MAIS VENDIDOS', 'beleza', 'tiktok-shop', 10000, '', '[]'::jsonb, '[]'::jsonb, null, 'https://vt.tiktok.com/ZS95WhYP5cL4n-ZoGHG/', '2026-12-10T00:00:00-03:00', '2027-03-20T00:00:00-03:00', null, false, false, true),
  ('camiseta-cantor-belo-meme', 'Camiseta Cantor Belo Meme', 'moda', 'tiktok-shop', 3299, '', '[]'::jsonb, '[]'::jsonb, null, 'https://vt.tiktok.com/ZS95Whk8KQ3PB-ePH7z/', '2026-12-10T00:00:00-03:00', '2027-03-20T00:00:00-03:00', null, false, false, true),
  ('parafusadeira-furadeira-25v-nakasaki', 'Parafusadeira Furadeira 25V Nakasaki Kit com Maleta', 'ferramentas', 'shopee', 9120, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820m5-mv3iib53t4owb4', 'https://s.shopee.com.br/8AYKfdoAy5', '2026-12-10T00:00:00-03:00', null, null, false, false, true),
  ('tamanco-feminino-flatform-gigil', 'Tamanco Feminino Flatform GiGiL', 'moda', 'shopee', 7132, '', '[]'::jsonb, '[]'::jsonb, null, 'https://s.shopee.com.br/BW39Mm8eM', '2026-12-10T00:00:00-03:00', null, null, false, false, true),
  ('cortina-led-fada-300-leds-usb', 'Cortina de LED Fada 300 LEDs 3m x 3m USB', 'casa', 'shopee', 2690, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/br-11134207-820lt-mrgksh5fvchz8d', 'https://s.shopee.com.br/907Rg5BBvQ', '2026-12-10T00:00:00-03:00', null, null, false, false, true),
  ('fone-ouvido-sem-fio-bluetooth-pop-up', 'Fone de Ouvido Sem Fio Bluetooth Pop-Up', 'tecnologia', 'shopee', 4289, '', '[]'::jsonb, '[]'::jsonb, 'https://down-br.img.susercontent.com/file/sg-11134201-7rfgq-m4f5wr636fsz75', 'https://s.shopee.com.br/6VQ6htsC9m', '2026-12-10T00:00:00-03:00', null, null, false, false, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, platform = excluded.platform,
  price_cents = excluded.price_cents, image_url = excluded.image_url,
  affiliate_url = excluded.affiliate_url,
  affiliate_link_created_at = excluded.affiliate_link_created_at,
  affiliate_link_expires_at = excluded.affiliate_link_expires_at,
  published = excluded.published, updated_at = now();
