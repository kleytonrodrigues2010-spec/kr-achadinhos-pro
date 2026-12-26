import { describe, expect, it } from 'vitest'
import { catalogCategory, catalogPlatform, catalogUsesReserve, classifyCatalogRow } from './catalog-compat'

const common = {id:'fixture',name:'Produto de teste',platform:'mercadolivre',category:'eletronicos',price_cents:1990,affiliate_url:'https://meli.la/TESTE-NAO-PUBLICAR?x=a%2Fb'}

describe('compatibilidade do catálogo real sem escrita',()=>{
  it('interpreta aliases auditados e não modifica o link ou a origem',()=>{
    expect(classifyCatalogRow(common)).toEqual({compatible:true,platform:'mercado-livre',category:'tecnologia',priceCents:1990})
    expect(common.platform).toBe('mercadolivre')
    expect(common.affiliate_url).toBe('https://meli.la/TESTE-NAO-PUBLICAR?x=a%2Fb')
  })
  it('inclui a Amazon e normaliza a classificação legada auditada, sem deduzir desconhecidas',()=>{
    expect(catalogPlatform('amazon')).toBe('amazon')
    expect(catalogCategory('esportes')).toBe('academia')
    expect(catalogCategory('desconhecida')).toBeNull()
    expect(classifyCatalogRow({...common,platform:'amazon',category:'esportes',affiliate_url:'https://amazon.com.br/dp/TESTE'})).toEqual({compatible:true,platform:'amazon',category:'academia',priceCents:1990})
  })
  it('não cria preço nem promove link de domínio errado ou espaços',()=>{
    expect(classifyCatalogRow({...common,price_cents:null})).toEqual({compatible:false,issues:['preço ausente ou inválido']})
    expect(classifyCatalogRow({...common,affiliate_url:'https://meli.la.evil.test/a'})).toEqual({compatible:false,issues:['link inválido para a plataforma']})
    expect(classifyCatalogRow({...common,affiliate_url:common.affiliate_url+' '})).toEqual({compatible:false,issues:['link inválido para a plataforma']})
  })
  it('permite rascunho sem link sem inventar um destino',()=>expect(classifyCatalogRow({...common,affiliate_url:null}).compatible).toBe(true))
  it('reserva de seed só é desativada por modo remoto explícito',()=>{
    expect(catalogUsesReserve(undefined)).toBe(true)
    expect(catalogUsesReserve('remote')).toBe(false)
  })
})
