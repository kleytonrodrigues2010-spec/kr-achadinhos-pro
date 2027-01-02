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

test('three platforms, one owner-review draft each; no publishing', () => {
  const r = planFirstSale(products, all(), now)
  assert.equal(r.auto_publish, false)
  assert.equal(r.growth_test.metrics, null)
  for (const item of r.summary) {
    assert.equal(item.ready, 1)
    assert.equal(item.review_priority.state, 'draft_for_owner_review')
    assert.match(item.review_priority.campaign.feed, /Publicidade/)
    assert.match(item.review_priority.campaign.short_post, /Link de afiliado/)
    assert.equal(item.review_priority.review_valid_until, '2027-01-02T13:30:00.000Z')
  }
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
