import test from 'node:test'
import assert from 'node:assert/strict'
import { planFirstSale } from './first-sale-core.mjs'

// Synthetic fixtures only. No real link or commercial data is included.
const now = Date.parse('2027-01-02T12:00:00Z')
const future = '2027-01-03T12:00:00Z'
const products = [
  { id: 'fixture-s', platform: 'shopee', name: 'Produto de teste A', category: 'cozinha', affiliate_url: 'https://shopee.com.br/fixture', image_url: 'https://example.invalid/a.png', price_cents: 1500 },
  { id: 'fixture-m', platform: 'mercado-livre', name: 'Produto de teste B', category: 'casa', affiliate_url: 'https://meli.la/fixture', image_url: 'https://example.invalid/b.png', price_cents: 2000 },
  { id: 'fixture-t', platform: 'tiktok-shop', name: 'Produto de teste C', category: 'moda', affiliate_url: 'https://vt.tiktok.com/fixture', affiliate_link_expires_at: future, image_url: 'https://example.invalid/c.png', price_cents: 3000 },
]
function check(p, overrides = {}) {
  return { verified_at: '2027-01-02T11:30:00Z', source: p.platform, name: p.name, product_identity_confirmed: true, title_claims_confirmed: true,
    price_cents: p.price_cents, variant_confirmed: true, price_unconditional: true, coupon_required: false, payment_condition_required: false,
    in_stock: true, purchase_enabled: true, affiliate_url: p.affiliate_url, affiliate_confirmed: true,
    commission_confirmed: true, commission_rate: 0.1, image_url: p.image_url, image_rights_confirmed: true, ...overrides }
}
const all = () => Object.fromEntries(products.map(p => [p.id, check(p)]))
const get = (p, checkOverrides = {}) => planFirstSale([p], { [p.id]: check(p, checkOverrides) }, now).summary.find(x => x.platform === p.platform).review_priority

test('three established platforms, one owner-review draft each; no publishing', () => {
  const r = planFirstSale(products, all(), now)
  assert.equal(r.auto_publish, false)
  assert.equal(r.growth_test.metrics, null)
  for (const item of r.summary.filter(x => x.platform !== 'magalu')) {
    assert.equal(item.ready, 1)
    assert.equal(item.review_priority.state, 'draft_for_owner_review')
    assert.match(item.review_priority.campaign.feed, /Publicidade/)
    assert.match(item.review_priority.campaign.short_post, /Link de afiliado/)
    assert.equal(item.review_priority.review_valid_until, '2027-01-02T13:30:00.000Z')
  }
  assert.equal(r.summary.find(x => x.platform === 'magalu').review_priority, null)
})
test('no verification means no campaign or link in result', () => {
  const r = planFirstSale(products, {}, now)
  assert.equal(r.summary.every(x => x.ready === 0), true)
  assert.equal(JSON.stringify(r).includes('https://'), false)
})
test('expired TikTok links and expired radar rows are blocked', () => {
  assert.ok(get({ ...products[2], affiliate_link_expires_at: '2027-01-02T10:00:00Z' }).pending.includes('link_invalid_or_expired'))
  assert.ok(get({ ...products[0], expires_at: '2027-01-02T10:00:00Z' }).pending.includes('radar_expired_or_invalid'))
  assert.ok(get({ ...products[2], affiliate_link_expires_at: null }).pending.includes('link_invalid_or_expired'))
})
test('rejects fake lookalike domains and wrong platform links', () => {
  assert.ok(get({ ...products[0], affiliate_url: 'https://shopee.com.br.example.invalid/fixture' }).pending.includes('link_invalid_or_expired'))
  assert.ok(get({ ...products[0], affiliate_url: products[1].affiliate_url }).pending.includes('link_invalid_or_expired'))
})
test('blocks missing stock, conditional price, stale evidence and unverified claims', () => {
  const r = get(products[0], { in_stock: false, coupon_required: true, verified_at: '2027-01-02T09:00:00Z', title_claims_confirmed: false })
  for (const p of ['stock_and_purchase', 'price_and_variant', 'fresh_official_check', 'product_identity_and_claims']) assert.ok(r.pending.includes(p))
  assert.equal(r.campaign, undefined)
})
test('image URL alone does not establish rights; missing image blocks', () => {
  assert.ok(get(products[0], { image_rights_confirmed: false }).pending.includes('image_and_rights'))
  assert.ok(get({ ...products[0], image_url: null }).pending.includes('image_and_rights'))
})
test('readiness outranks pending candidate without guessing demand', () => {
  const p = { ...products[0], id: 'a-pending' }
  const r = planFirstSale([p, ...products], all(), now)
  assert.equal(r.summary[0].total, 2)
  assert.equal(r.summary[0].review_priority.id, products[0].id)
})
test('reject duplicate identifiers and malformed rows', () => {
  assert.throws(() => planFirstSale([products[0], products[0]], {}, now))
  assert.throws(() => planFirstSale([{ ...products[0], platform: 'unknown' }], {}, now))
})

const magalu = { id: 'fixture-magalu', platform: 'magalu', name: 'Produto de teste D', category: 'casa', affiliate_url: 'https://www.magazinevoce.com.br/fixture-store/fixture-product', image_url: 'https://example.invalid/d.png', price_cents: 2500 }
const magaluChecks = { magalu_account_active: true, magalu_link_generated_officially: true, magalu_link_kind: 'product', magalu_organic_only: true, magalu_no_spam: true, magalu_independent_disclosure: true, magalu_media_unmodified: true, magalu_brand_permission_confirmed: true }
test('fourth platform produces independent organic draft only after Magalu checks', () => {
  const r = get(magalu, magaluChecks)
  assert.equal(r.state, 'draft_for_owner_review')
  assert.match(r.campaign.feed, /afiliado independente/)
  assert.match(r.campaign.note, /não modifique artes oficiais/)
  assert.equal(r.campaign.channels.includes('Instagram'), true)
})
test('Magalu blocks unconfirmed program, paid promotion, unofficial product link and altered media', () => {
  const r = get(magalu, { ...magaluChecks, magalu_account_active: false, magalu_organic_only: false, magalu_link_generated_officially: false, magalu_media_unmodified: false })
  assert.equal(r.state, 'pending_review')
  for (const p of ['magalu_account_approval', 'magalu_product_link', 'magalu_organic_rules', 'magalu_media_rules']) assert.ok(r.pending.includes(p))
  assert.equal(r.campaign, undefined)
})
test('a storefront URL, lookalike domain and ordinary retailer URL are not validated product links', () => {
  for (const affiliate_url of ['https://www.influenciadormagalu.com.br/fixture-store', 'https://magazinevoce.com.br.example.invalid/fixture-store/fixture-product', 'https://www.magazineluiza.com.br/fixture-product']) {
    assert.ok(get({ ...magalu, affiliate_url }, magaluChecks).pending.includes('magalu_product_link'))
  }
})
