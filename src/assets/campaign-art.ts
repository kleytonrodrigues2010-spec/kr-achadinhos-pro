/**
 * Artes dos banners de campanha (WebP embutido como data-URI, um módulo por
 * campanha). O carregamento é sob demanda: só a arte da campanha exibida
 * entra no navegador, as demais ficam em chunks separados.
 */
export const campaignArtLoaders: Record<string, () => Promise<{ default: string }>> = {
  'volta-as-aulas': () => import('./campaigns/volta-as-aulas'),
  carnaval: () => import('./campaigns/carnaval'),
  pascoa: () => import('./campaigns/pascoa'),
  'dia-das-maes': () => import('./campaigns/dia-das-maes'),
  'festa-junina': () => import('./campaigns/festa-junina'),
  'dia-dos-pais': () => import('./campaigns/dia-dos-pais'),
  'dia-das-criancas': () => import('./campaigns/dia-das-criancas'),
  halloween: () => import('./campaigns/halloween'),
  'black-friday': () => import('./campaigns/black-friday'),
  natal: () => import('./campaigns/natal'),
  'ano-novo': () => import('./campaigns/ano-novo'),
  'ofertas-365': () => import('./campaigns/ofertas-365'),
}
