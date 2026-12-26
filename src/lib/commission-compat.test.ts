import { describe, expect, it } from 'vitest'
import { mapCommissionRow, normalizeCommissionStatus, summarizeByPlatform } from './commissions'
import { commissionInputSchema, productInputSchema } from './product-input'
import { isAllowedAffiliateUrl, isAllowedImageUrl } from './allowed-urls'
import { platforms } from '@/data/fixtures'
import { classifyCatalogRow } from './catalog-compat'
import { defaultExpiry } from './link-validity'
import type { PlatformId } from './types'

const raw = { id:1, date:'2026-12-26', platform:'mercadolivre', product_id:null, amount_cents:1234, status:'confirmada', notes:null }
const examples: [PlatformId,string][] = [
  ['shopee','https://s.shopee.com.br/TESTE-NAO-PUBLICAR'],
  ['mercado-livre','https://meli.la/TESTE-NAO-PUBLICAR'],
  ['tiktok-shop','https://vt.tiktok.com/TESTE-NAO-PUBLICAR'],
  ['amazon','https://amazon.com.br/dp/TESTE-NAO-PUBLICAR'],
]
describe('compatibilidade financeira sem acesso a produção', () => {
  it('normaliza aliases antigos sem alterar a linha', () => {
    expect(mapCommissionRow(raw)).toEqual({id:1,date:raw.date,platform:'mercado-livre',productId:null,amountCents:1234,status:'aprovada',notes:''})
    expect(raw.status).toBe('confirmada')
    expect(raw.platform).toBe('mercadolivre')
  })
  it.each(examples)('aceita cadastro e comissão em %s', (platform, affiliateUrl) => {
    const draft = { id:null,name:'Fixture privada',category:'casa',platform,priceCents:100,description:'',highlights:[],tags:[],imageUrl:null,affiliateUrl:null,affiliateLinkCreatedAt:null,affiliateLinkExpiresAt:null,compareGroup:null,featured:false,dealOfDay:false,published:false }
    expect(productInputSchema.safeParse(draft).success).toBe(true)
    expect(productInputSchema.safeParse({...draft,published:true}).success).toBe(false)
    expect(productInputSchema.safeParse({...draft,published:true,affiliateUrl,affiliateLinkCreatedAt:'2026-12-26'}).success).toBe(true)
    expect(classifyCatalogRow({id:'test',name:'Fixture',platform,category:'casa',price_cents:100,affiliate_url:affiliateUrl}).compatible).toBe(true)
    for (const status of ['pendente','aprovada','paga','cancelada']) {
      expect(commissionInputSchema.safeParse({date:raw.date,platform,productId:null,amountCents:0,status,notes:'Teste local'}).success).toBe(true)
    }
  })
  it('soma as quatro plataformas sem contabilizar cancelamentos como receita', () => {
    const rows = examples.map(([platform],i)=>mapCommissionRow({...raw,id:i+1,platform,amount_cents:100*(i+1),status:i===3?'cancelada':'paga'}))
    const totals = summarizeByPlatform(rows,platforms.map(p=>p.id))
    expect(totals.geral.total).toBe(600)
    expect(totals.amazon.cancelada).toBe(400)
    expect(totals.amazon.total).toBe(0)
    expect(totals['mercado-livre'].paga).toBe(200)
  })
  it('falha explicitamente em vez de esconder registros desconhecidos',()=>{
    expect(normalizeCommissionStatus('desconhecido')).toBeNull()
    expect(()=>mapCommissionRow({...raw,status:'desconhecido'})).toThrow(/incompatível/)
    expect(()=>mapCommissionRow({...raw,platform:'desconhecida'})).toThrow(/incompatível/)
    expect(()=>mapCommissionRow({...raw,amount_cents:-1})).toThrow(/incompatível/)
    expect(commissionInputSchema.safeParse({date:'2026-02-30',platform:'amazon',productId:null,amountCents:0,status:'paga',notes:''}).success).toBe(false)
  })
  it('respeita links exatos e valida apenas hosts/caminhos de imagem previstos',()=>{
    expect(isAllowedAffiliateUrl('https://amzn.to/TESTE','amazon')).toBe(true)
    expect(isAllowedAffiliateUrl('https://amazon.com.br.evil.test/TESTE','amazon')).toBe(false)
    expect(isAllowedAffiliateUrl('https://amazon.com.br/TESTE','shopee')).toBe(false)
    expect(isAllowedImageUrl('https://m.media-amazon.com/images/I/fixture.jpg')).toBe(true)
    expect(isAllowedImageUrl('https://www.amazon.com.br/images/I/fixture.jpg')).toBe(true)
    expect(isAllowedImageUrl('https://www.amazon.com.br/dp/fixture')).toBe(false)
    expect(isAllowedImageUrl('https://cf.shopee.com.br/file/fixture')).toBe(true)
    expect(isAllowedImageUrl('https://www.tiktok.com/shop/images/fixture.jpg')).toBe(true)
    expect(defaultExpiry('amazon','2026-12-26T03:00:00Z',null)).toBeNull()
  })
})
