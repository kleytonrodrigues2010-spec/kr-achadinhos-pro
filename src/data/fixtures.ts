/**
 * DADOS DEMONSTRATIVOS
 *
 * Todos os produtos abaixo são exemplos para visualizar o layout.
 * Os preços são ilustrativos, não existem descontos, avaliações ou
 * comissões, e nenhum link de afiliado real foi cadastrado.
 *
 * Numa próxima etapa estes dados serão substituídos pelos produtos
 * cadastrados na área administrativa (Supabase).
 */
import type {
  Category,
  Platform,
  PlatformId,
  PriceRange,
  Product,
} from '@/lib/types'

export const categories: Category[] = [
  { id: 'tecnologia', label: 'Tecnologia', description: 'Eletrônicos, acessórios e gadgets' },
  { id: 'casa', label: 'Casa', description: 'Organização, decoração e utilidades' },
  { id: 'cozinha', label: 'Cozinha', description: 'Eletroportáteis e utensílios' },
  { id: 'beleza', label: 'Beleza', description: 'Cuidados pessoais e skincare' },
  { id: 'moda', label: 'Moda', description: 'Roupas, calçados e acessórios' },
  { id: 'academia', label: 'Academia', description: 'Treino, fitness e bem-estar' },
  { id: 'ferramentas', label: 'Ferramentas', description: 'Manutenção e faça você mesmo' },
  { id: 'automotivo', label: 'Automotivo', description: 'Acessórios e cuidados com o carro' },
  { id: 'papelaria', label: 'Papelaria', description: 'Agendas, cadernos e escritório' },
  { id: 'pet', label: 'Pet', description: 'Ração, higiene e acessórios para pets' },
  { id: 'kids', label: 'Kids', description: 'Bebê e infantil' },
  { id: 'brinquedos', label: 'Brinquedos', description: 'Brinquedos e diversão para crianças' },
  { id: 'games', label: 'Games', description: 'Videogames, consoles e acessórios gamer' },
  { id: 'jogos', label: 'Jogos', description: 'Tabuleiro, cartas e festa' },
  { id: 'flores', label: 'Flores', description: 'Flores, buquês e presentes florais' },
]

export const platforms: Platform[] = [
  { id: 'shopee', label: 'Shopee', prep: 'na' },
  { id: 'mercado-livre', label: 'Mercado Livre', prep: 'no' },
  { id: 'tiktok-shop', label: 'TikTok Shop', prep: 'no' },
  { id: 'amazon', label: 'Amazon', prep: 'na' },
]

/** "na Shopee", "no Mercado Livre", "no TikTok Shop". */
export function onPlatform(id: PlatformId): string {
  const p = getPlatform(id)
  return p ? `${p.prep} ${p.label}` : 'na loja'
}

export const priceRanges: PriceRange[] = [
  { id: 'ate-50', label: 'Até R$ 50', minCents: 0, maxCents: 5000 },
  { id: '50-150', label: 'R$ 50 a R$ 150', minCents: 5000, maxCents: 15000 },
  { id: '150-500', label: 'R$ 150 a R$ 500', minCents: 15000, maxCents: 50000 },
  { id: '500-mais', label: 'Acima de R$ 500', minCents: 50000, maxCents: null },
]

const updatedAt = '2026-12-04T12:00:00.000Z'

type DemoKeys =
  | 'isDemo'
  | 'affiliateUrl'
  | 'affiliateLinkCreatedAt'
  | 'affiliateLinkExpiresAt'
  | 'compareGroup'
  | 'imageUrl'
  | 'updatedAt'

function demo(p: Omit<Product, DemoKeys>): Product {
  return {
    ...p,
    isDemo: true,
    affiliateUrl: null,
    affiliateLinkCreatedAt: null,
    affiliateLinkExpiresAt: null,
    // produtos demonstrativos nunca entram no comparador de preços
    compareGroup: null,
    imageUrl: null,
    updatedAt,
  }
}

export const products: Product[] = [
  demo({
    id: 'demo-fone-bluetooth',
    name: 'Fone de ouvido Bluetooth (exemplo)',
    category: 'tecnologia',
    platform: 'shopee',
    priceCents: 8990,
    description:
      'Produto demonstrativo para ilustrar como um fone sem fio aparece no catálogo, com descrição, destaques e botão de afiliado.',
    highlights: ['Conexão sem fio', 'Estojo de carregamento', 'Microfone integrado'],
    tags: ['fone', 'headphone', 'earbuds', 'audio', 'bluetooth', 'sem fio'],
    featured: true,
    dealOfDay: true,
  }),
  demo({
    id: 'demo-carregador-turbo',
    name: 'Carregador USB-C rápido (exemplo)',
    category: 'tecnologia',
    platform: 'mercado-livre',
    priceCents: 5990,
    description:
      'Exemplo de acessório de tecnologia. Os dados técnicos reais serão informados no cadastro do produto.',
    highlights: ['Entrada USB-C', 'Compacto', 'Ideal para celular'],
    tags: ['carregador', 'usb-c', 'celular', 'tomada', 'turbo'],
    featured: false,
    dealOfDay: false,
  }),
  demo({
    id: 'demo-smartwatch',
    name: 'Relógio inteligente esportivo (exemplo)',
    category: 'tecnologia',
    platform: 'shopee',
    priceCents: 19990,
    description:
      'Exemplo de smartwatch para demonstrar cartões com preço ilustrativo na faixa de R$ 150 a R$ 500.',
    highlights: ['Monitor de atividades', 'Notificações', 'Pulseira de silicone'],
    tags: ['smartwatch', 'relogio', 'pulseira', 'fitness', 'notificacao'],
    featured: true,
    dealOfDay: false,
  }),
  demo({
    id: 'demo-organizador-gavetas',
    name: 'Kit organizador de gavetas (exemplo)',
    category: 'casa',
    platform: 'shopee',
    priceCents: 3490,
    description:
      'Exemplo de utilidade doméstica para mostrar a categoria Casa no catálogo.',
    highlights: ['Vários tamanhos', 'Encaixe modular', 'Fácil de limpar'],
    tags: ['organizador', 'gaveta', 'organizacao', 'closet', 'armario'],
    featured: false,
    dealOfDay: true,
  }),
  demo({
    id: 'demo-luminaria-led',
    name: 'Luminária LED de mesa (exemplo)',
    category: 'casa',
    platform: 'mercado-livre',
    priceCents: 12990,
    description:
      'Produto demonstrativo de iluminação, com destaques e descrição de exemplo.',
    highlights: ['Luz ajustável', 'Haste flexível', 'Baixo consumo'],
    tags: ['luminaria', 'led', 'abajur', 'escritorio', 'home office', 'luz'],
    featured: true,
    dealOfDay: false,
  }),
  demo({
    id: 'demo-fritadeira-ar',
    name: 'Fritadeira sem óleo (exemplo)',
    category: 'cozinha',
    platform: 'mercado-livre',
    priceCents: 39990,
    description:
      'Exemplo de eletroportátil. Preço meramente ilustrativo, sem relação com ofertas reais.',
    highlights: ['Cesto antiaderente', 'Timer', 'Controle de temperatura'],
    tags: ['airfryer', 'air fryer', 'fritadeira', 'eletroportatil', 'sem oleo'],
    featured: true,
    dealOfDay: true,
  }),
  demo({
    id: 'demo-jogo-facas',
    name: 'Jogo de facas inox (exemplo)',
    category: 'cozinha',
    platform: 'shopee',
    priceCents: 7490,
    description: 'Exemplo de utensílio de cozinha para o catálogo demonstrativo.',
    highlights: ['Aço inox', 'Suporte incluso', 'Vários tamanhos'],
    tags: ['faca', 'facas', 'inox', 'utensilio', 'churrasco'],
    featured: false,
    dealOfDay: false,
  }),
  demo({
    id: 'demo-secador-cabelo',
    name: 'Secador de cabelo compacto (exemplo)',
    category: 'beleza',
    platform: 'mercado-livre',
    priceCents: 14990,
    description: 'Produto demonstrativo da categoria Beleza.',
    highlights: ['Duas velocidades', 'Bocal concentrador', 'Cabo longo'],
    tags: ['secador', 'cabelo', 'escova', 'beleza', 'hair'],
    featured: false,
    dealOfDay: false,
  }),
  demo({
    id: 'demo-kit-skincare',
    name: 'Kit de skincare básico (exemplo)',
    category: 'beleza',
    platform: 'shopee',
    priceCents: 6990,
    description:
      'Exemplo de kit de cuidados com a pele para demonstrar textos de divulgação.',
    highlights: ['Limpeza', 'Hidratação', 'Uso diário'],
    tags: ['skincare', 'pele', 'hidratante', 'rosto', 'cuidados'],
    featured: true,
    dealOfDay: false,
  }),
  demo({
    id: 'demo-tenis-corrida',
    name: 'Tênis de corrida leve (exemplo)',
    category: 'moda',
    platform: 'mercado-livre',
    priceCents: 24990,
    description: 'Exemplo de calçado esportivo para a categoria Moda.',
    highlights: ['Solado amortecido', 'Tecido respirável', 'Vários tamanhos'],
    tags: ['tenis', 'calcado', 'corrida', 'sapato', 'esporte'],
    featured: true,
    dealOfDay: false,
  }),
  demo({
    id: 'demo-mochila-notebook',
    name: 'Mochila para notebook (exemplo)',
    category: 'moda',
    platform: 'shopee',
    priceCents: 11990,
    description: 'Produto demonstrativo de acessório para o dia a dia.',
    highlights: ['Compartimento acolchoado', 'Vários bolsos', 'Alças ajustáveis'],
    tags: ['mochila', 'bolsa', 'notebook', 'viagem', 'escola'],
    featured: false,
    dealOfDay: true,
  }),
  demo({
    id: 'demo-halteres',
    name: 'Par de halteres ajustáveis (exemplo)',
    category: 'academia',
    platform: 'mercado-livre',
    priceCents: 29990,
    description: 'Exemplo de equipamento para treino em casa.',
    highlights: ['Anilhas removíveis', 'Pegada emborrachada', 'Treino em casa'],
    tags: ['halter', 'halteres', 'peso', 'musculacao', 'treino', 'gym'],
    featured: false,
    dealOfDay: false,
  }),
  demo({
    id: 'demo-tapete-yoga',
    name: 'Tapete de yoga antiderrapante (exemplo)',
    category: 'academia',
    platform: 'shopee',
    priceCents: 4990,
    description: 'Produto demonstrativo da categoria Academia.',
    highlights: ['Antiderrapante', 'Fácil de enrolar', 'Leve'],
    tags: ['tapete', 'yoga', 'pilates', 'alongamento', 'colchonete'],
    featured: false,
    dealOfDay: true,
  }),
  demo({
    id: 'demo-parafusadeira',
    name: 'Parafusadeira a bateria (exemplo)',
    category: 'ferramentas',
    platform: 'mercado-livre',
    priceCents: 34990,
    description: 'Exemplo de ferramenta elétrica para ilustrar a categoria Ferramentas.',
    highlights: ['Bateria recarregável', 'Kit de bits', 'Maleta'],
    tags: ['parafusadeira', 'furadeira', 'bateria', 'ferramenta', 'diy'],
    featured: true,
    dealOfDay: false,
  }),
  demo({
    id: 'demo-jogo-chaves',
    name: 'Jogo de chaves e soquetes (exemplo)',
    category: 'ferramentas',
    platform: 'shopee',
    priceCents: 8990,
    description: 'Produto demonstrativo para manutenção doméstica.',
    highlights: ['Estojo organizador', 'Vários encaixes', 'Uso doméstico'],
    tags: ['chave', 'soquete', 'catraca', 'kit ferramentas', 'manutencao'],
    featured: false,
    dealOfDay: false,
  }),
  demo({
    id: 'demo-aspirador-carro',
    name: 'Aspirador portátil automotivo (exemplo)',
    category: 'automotivo',
    platform: 'shopee',
    priceCents: 9990,
    description: 'Exemplo de acessório para limpeza do carro.',
    highlights: ['Compacto', 'Bocais extras', 'Fácil de guardar'],
    tags: ['aspirador', 'carro', 'limpeza', 'automotivo', 'veiculo'],
    featured: false,
    dealOfDay: true,
  }),
  demo({
    id: 'demo-suporte-celular-carro',
    name: 'Suporte de celular para carro (exemplo)',
    category: 'automotivo',
    platform: 'mercado-livre',
    priceCents: 3990,
    description: 'Produto demonstrativo da categoria Automotivo.',
    highlights: ['Encaixe na saída de ar', 'Giro 360°', 'Ajuste fácil'],
    tags: ['suporte', 'celular', 'carro', 'gps', 'veicular'],
    featured: true,
    dealOfDay: false,
  }),
  demo({
    id: 'demo-mini-ring-light',
    name: 'Mini ring light para celular (exemplo)',
    category: 'tecnologia',
    platform: 'tiktok-shop',
    priceCents: 4990,
    description:
      'Produto demonstrativo do TikTok Shop para ilustrar acessórios de gravação de vídeos curtos.',
    highlights: ['Luz regulável', 'Suporte para celular', 'Ideal para vídeos curtos'],
    tags: ['ring light', 'iluminacao', 'luz', 'celular', 'video', 'tiktok', 'selfie'],
    featured: true,
    dealOfDay: true,
  }),
  demo({
    id: 'demo-garrafa-termica',
    name: 'Garrafa térmica de aço (exemplo)',
    category: 'academia',
    platform: 'tiktok-shop',
    priceCents: 5990,
    description: 'Exemplo de produto do TikTok Shop na categoria Academia.',
    highlights: ['Parede dupla', 'Tampa com trava', 'Fácil de transportar'],
    tags: ['garrafa', 'termica', 'agua', 'squeeze', 'treino'],
    featured: false,
    dealOfDay: false,
  }),
  demo({
    id: 'demo-escova-secadora',
    name: 'Escova secadora rotativa (exemplo)',
    category: 'beleza',
    platform: 'tiktok-shop',
    priceCents: 15990,
    description: 'Produto demonstrativo do TikTok Shop para a categoria Beleza.',
    highlights: ['Cerdas mistas', 'Duas temperaturas', 'Cabo giratório'],
    tags: ['escova', 'secadora', 'cabelo', 'beleza', 'hair'],
    featured: true,
    dealOfDay: false,
  }),
  demo({
    id: 'demo-mixer-portatil',
    name: 'Mixer portátil recarregável (exemplo)',
    category: 'cozinha',
    platform: 'tiktok-shop',
    priceCents: 8990,
    description: 'Exemplo de eletroportátil vendido no TikTok Shop.',
    highlights: ['Recarregável por USB', 'Copo incluso', 'Fácil de limpar'],
    tags: ['mixer', 'liquidificador', 'shake', 'portatil', 'vitamina'],
    featured: false,
    dealOfDay: true,
  }),
]

export function getProduct(id: string): Product | undefined {
  return products.find((p) => p.id === id)
}

export function getCategory(id: string): Category | undefined {
  return categories.find((c) => c.id === id)
}

export function getPlatform(id: string): Platform | undefined {
  return platforms.find((p) => p.id === id)
}
