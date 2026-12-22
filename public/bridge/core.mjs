export const platforms = {
  shopee: ['shopee.com.br','shope.ee'],
  'mercado-livre': ['mercadolivre.com.br','mercadolivre.com','meli.la'],
  'tiktok-shop': ['tiktok.com','tiktokshop.com']
};
export const categories = ['tecnologia','casa','cozinha','beleza','moda','academia','ferramentas','automotivo','papelaria','pet','kids','brinquedos','games','jogos','flores'];
const hostMatches = (host, domains) => domains.some(d => host===d || host.endsWith('.'+d));
export function detect(link) {
  if (typeof link !== 'string' || link.length>1000 || /[\s\\]/.test(link)) return null;
  try {
    const u=new URL(link);
    if(u.protocol!=='https:' || u.username || u.password || u.port || !u.pathname || u.pathname==='/') return null;
    return Object.keys(platforms).find(p=>hostMatches(u.hostname,platforms[p]))||null;
  } catch { return null; }
}
export function priceCents(raw) {
  const s=String(raw??'').trim();
  if(!/^\d+(?:[,.]\d{1,2})?$/.test(s)) return null;
  const [whole, frac='']=s.replace(',','.').split('.');
  const n=Number(whole)*100+Number(frac.padEnd(2,'0'));
  return Number.isSafeInteger(n)&&n>0&&n<=100000000?n:null;
}
export function isDate(s) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(s||'')) return false;
  const d=new Date(s+'T00:00:00Z');
  return !isNaN(+d)&&d.toISOString().slice(0,10)===s;
}
export function imageOK(s) {
  if(!s) return true;
  try {
    const u=new URL(s);
    return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&
      (hostMatches(u.hostname,['susercontent.com','mlstatic.com','ibyteimg.com','tiktokcdn.com','tiktokcdn-us.com'])||
      (u.hostname==='olmgjuwhoofxvyypnmnp.supabase.co'&&u.pathname.startsWith('/storage/v1/object/public/product-images/')));
  } catch {return false;}
}
export function validate(row, now=new Date()) {
  const errors=[];
  if(detect(row.affiliate_url)!==row.platform) errors.push('Link inválido');
  if(!row.name||row.name.trim().length<3||row.name.trim().length>160) errors.push('Nome (3–160 caracteres)');
  if(!Number.isInteger(row.price_cents)||row.price_cents<1||row.price_cents>100000000) errors.push('Preço real');
  if(!categories.includes(row.category)) errors.push('Categoria');
  if(!imageOK(row.image_url)) errors.push('Imagem não autorizada');
  if(!isDate(row.link_date)||+new Date(row.link_date+'T03:00:00Z')>+now) errors.push('Data real de geração');
  else if(row.platform==='tiktok-shop' && +new Date(row.link_date+'T03:00:00Z')+100*864e5<=+now) errors.push('Link TikTok vencido');
  if(!row.confirmed) errors.push('Confirme link e dados reais');
  return errors;
}
export function parseLines(input, known=[]) {
  const seen=new Set(known), rows=[], rejected=[];
  for(const line of input.split(/\r?\n/)) {
    if(!line.trim()) continue;
    const fields=line.includes('\t')?line.split('\t'):[line.trim()];
    const [link,name='',price='',category='',date='',image='']=fields.map(x=>x.trim());
    const platform=detect(link);
    if(!platform){rejected.push({link,reason:'Link HTTPS de plataforma não reconhecida'});continue;}
    if(seen.has(link)){rejected.push({link,reason:'Link já existente ou repetido'});continue;}
    seen.add(link);
    rows.push({affiliate_url:link,platform,name,price_cents:priceCents(price),category,link_date:isDate(date)?date:null,image_url:image||null,confirmed:false});
  }
  return {rows,rejected};
}
export function chunks(rows,n=100) {
  if(!Number.isInteger(n)||n<1)throw Error('Lote inválido');
  return Array.from({length:Math.ceil(rows.length/n)},(_,i)=>rows.slice(i*n,(i+1)*n));
}
