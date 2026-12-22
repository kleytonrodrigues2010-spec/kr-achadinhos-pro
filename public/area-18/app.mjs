import {validConfig,request,openCatalog} from './core.mjs';
const $=id=>document.getElementById(id);
let config,token=null,rows=[],expiresAt=0,generation=0,timer;
function clear(message='Acesso encerrado.'){
  generation++; token=null;rows=[];expiresAt=0;clearInterval(timer);
  $('products').replaceChildren();$('catalog').hidden=true;$('gate').hidden=false;
  $('login').reset();$('enter').disabled=!validConfig(config);$('status').textContent=message;
}
function render(){
  if(!token||Date.now()>=expiresAt){clear();return;}
  const category=$('category').value;
  const cards=rows.filter(p=>!category||p.category===category).map(p=>{
    const el=document.createElement('article');el.className='product';
    const name=document.createElement('h2');name.textContent=p.name;
    const platform=document.createElement('p');platform.textContent=p.platform==='shopee'?'Shopee':'Mercado Livre';
    const price=document.createElement('strong');price.textContent=(p.price_cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
    const date=document.createElement('p');date.textContent='Preço de referência: '+p.price_date;
    const link=document.createElement('a');link.className='offer';link.href=p.affiliate_url;link.target='_blank';link.rel='sponsored noopener noreferrer';link.textContent='Ver oferta';
    el.append(name,platform,price,date,link);return el;
  });
  $('products').replaceChildren(...cards);
  if(!cards.length){const p=document.createElement('p');p.textContent='Nenhuma oferta publicada nesta seleção.';$('products').append(p);}
}
async function refresh(){
  const g=generation,active=token;
  if(!active)return;
  try {
    const result=await openCatalog(config,active);
    if(g!==generation)return;
    rows=result.rows;expiresAt=result.expiresAt;render();
  }catch{if(g===generation)clear('Acesso expirado, revogado ou indisponível.');}
}
$('login').addEventListener('submit',async e=>{
  e.preventDefault();if(!validConfig(config))return;
  const g=++generation,form=new FormData(e.target);$('enter').disabled=true;$('status').textContent='Verificando acesso…';
  try{
    const auth=await request(config,'/auth/v1/token?grant_type=password',{method:'POST',body:{email:String(form.get('email')).trim(),password:form.get('password')}});
    if(!auth.access_token)throw Error('Não autorizado.');
    const result=await openCatalog(config,auth.access_token);
    if(g!==generation)return;
    token=auth.access_token;rows=result.rows;expiresAt=result.expiresAt;
    $('gate').hidden=true;$('catalog').hidden=false;$('status').textContent='';render();
    timer=setInterval(refresh,30000);
  }catch{if(g===generation)clear('Conta não autorizada, idade não verificada ou serviço indisponível.');}
  finally{e.target.reset();$('enter').disabled=!validConfig(config);}
});
$('logout').addEventListener('click',()=>clear());
$('category').addEventListener('change',render);
window.addEventListener('pagehide',()=>clear());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&token)clear('Por segurança, entre novamente.');});
try {
  config=await fetch('./config.json',{cache:'no-store',credentials:'omit',redirect:'error'}).then(r=>r.ok?r.json():null);
  if(!validConfig(config))throw Error();
  $('enter').disabled=false;
}catch{$('status').textContent='Área reservada ainda não disponível.';}
