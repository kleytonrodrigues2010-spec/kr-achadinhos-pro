export const BASE='https://olmgjuwhoofxvyypnmnp.supabase.co';
export function validConfig(c) { return c?.url===BASE && typeof c.key==='string' && c.key.length>10; }
export function validOffer(p) {
  return typeof p?.name==='string' && Number.isSafeInteger(p.price_cents) && p.price_cents>0 &&
    ((p.platform==='shopee' && /^https:\/\/s\.shopee\.com\.br\/[A-Za-z0-9]+$/.test(p.affiliate_url)) ||
    (p.platform==='mercado-livre' && /^https:\/\/meli\.la\/[A-Za-z0-9]+$/.test(p.affiliate_url)));
}
export async function request(config,path,{token,method='GET',body}={},fetcher=fetch) {
  if(!validConfig(config)) throw Error('Área indisponível.');
  const headers={apikey:config.key,Accept:'application/json'};
  if(token) headers.Authorization='Bearer '+token;
  if(body) headers['Content-Type']='application/json';
  const res=await fetcher(BASE+path,{method,headers,body:body?JSON.stringify(body):undefined,cache:'no-store',redirect:'error',credentials:'omit'});
  if(!res.ok) throw Error('Acesso não autorizado ou serviço indisponível.');
  return res.json();
}
export async function openCatalog(config,token,fetcher=fetch) {
  if(!token) throw Error('Autenticação necessária.');
  const access=await request(config,'/rest/v1/kr_age_access?select=expires_at&limit=1',{token},fetcher);
  if(!Array.isArray(access)||access.length!==1||!Number.isFinite(Date.parse(access[0].expires_at))||Date.parse(access[0].expires_at)<=Date.now()) throw Error('Idade ainda não verificada ou acesso expirado.');
  const rows=await request(config,'/rest/v1/kr_adult_products?select=id,name,category,platform,price_cents,affiliate_url,price_date&order=name&limit=100',{token},fetcher);
  if(!Array.isArray(rows)) throw Error('Catálogo indisponível.');
  return {rows:rows.filter(validOffer),expiresAt:Date.parse(access[0].expires_at)};
}
