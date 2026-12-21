-- Novas categorias (21/12/2026): pet, kids, brinquedos, games, jogos, flores.
-- Também inclui 'papelaria', que já existia no site mas faltava no CHECK inicial.
-- Atualiza a constraint de categoria da tabela de produtos para aceitar as 15.

alter table public.products
  drop constraint if exists products_category_check;

alter table public.products
  add constraint products_category_check
  check (category in (
    'tecnologia', 'casa', 'cozinha', 'beleza', 'moda', 'academia',
    'ferramentas', 'automotivo', 'papelaria',
    'pet', 'kids', 'brinquedos', 'games', 'jogos', 'flores'
  ));
