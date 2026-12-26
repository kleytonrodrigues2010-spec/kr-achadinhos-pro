import {parseLines,validate,categories,chunks,priceCents} from './core.mjs';
import {fromBridgeRow,makeHandoff} from './growth-handoff.mjs';
import {BridgeAPI} from './api.mjs';
const $=id=>document.getElementById(id);
const el=(tag,txt)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n;};
let api, config={}, rows=[], known=[], selected=new Set(), busy=false, demo=false;
const report=t=>$('notice').textContent=t;
const ready=r=>r.status==='pending'&&!validate(r).length;
function setBusy(v){busy=v;for(const id of ['enqueue','refresh','publish','confirm','logout','select','clear','bulk-review','growth-export'])$(id).disabled=v; document.querySelectorAll('#rows input,#rows select,#rows button').forEach(n=>{if(v){n.dataset.wasDisabled=String(n.disabled);n.disabled=true;}else if('wasDisabled' in n.dataset){n.disabled=n.dataset.wasDisabled==='true';delete n.dataset.wasDisabled;}});}
async function work(fn){if(busy)return;setBusy(true);try{await fn();}catch(e){report(e.message||'Falha inesperada.');}finally{setBusy(false);}}
const memory={rows:[],async list(t){return t==='products'?[]:structuredClone(this.rows);},async enqueue(items){const fresh=items.filter(r=>!this.rows.some(q=>q.affiliate_url===r.affiliate_url)).map(r=>({...r,id:crypto.randomUUID(),status:'pending',created_at:new Date().toISOString()}));this.rows.push(...fresh);return fresh;},async edit(id,fields){const r=this.rows.find(r=>r.id===id&&r.status==='pending');if(!r)return [];Object.assign(r,fields);return [r];},async publish(ids){return this.rows.filter(r=>ids.includes(r.id)&&ready(r)).map(r=>{r.status='published';return {queue_id:r.id,outcome:'published'};});},async logout(){this.rows=[];}};
async function load(){
  rows=await api.list('kr_bridge_queue');const p=await api.list('products','id,affiliate_url');known=[...(config.seedLinks||[]),...p.map(r=>r.affiliate_url),...rows.map(r=>r.affiliate_url)];
  selected=new Set([...selected].filter(id=>rows.some(r=>r.id===id&&ready(r))));render();
}
function field(parent,r,key,label,type='text'){
  const l=el('label',label),input=el('input');input.type=type;input.value=key==='price_cents'?(r[key]==null?'':(r[key]/100).toFixed(2).replace('.',',')):(r[key]??'');input.dataset.key=key;l.append(input);parent.append(l);return input;
}
function render(){
  $('pending').textContent=rows.filter(r=>r.status==='pending').length;$('ready').textContent=rows.filter(ready).length;$('published').textContent=rows.filter(r=>r.status==='published').length;$('duplicates').textContent=rows.filter(r=>r.status==='duplicate').length;
  const host=$('rows');host.replaceChildren(); const filter=$('filter').value;
  const listing=rows.filter(r=>filter==='all'||r.status===filter).slice().reverse();
  if(!listing.length)host.append(el('p','Nenhum item neste filtro.'));
  for(const r of listing){
    const card=el('article');card.className='item';const top=el('div');top.className='item-top';const l=el('label');const check=el('input');check.type='checkbox';check.checked=selected.has(r.id);check.disabled=!ready(r);check.addEventListener('change',()=>{check.checked?selected.add(r.id):selected.delete(r.id);});l.append(check,document.createTextNode(r.name||'Produto aguardando dados'));top.append(l,el('span',r.platform));card.append(top);
    const link=el('span',r.affiliate_url);link.className='url';card.append(link);
    if(r.status!=='pending'){card.append(el('p',r.status==='published'?'Publicado'+(r.published_at?' · '+new Date(r.published_at).toLocaleString('pt-BR'):''):'Duplicado — não sobrescrito'));host.append(card);continue;}
    const fields=el('div');fields.className='fields';const name=field(fields,r,'name','Nome real');const price=field(fields,r,'price_cents','Preço (R$)');const date=field(fields,r,'link_date','Data de geração','date');
    const catlabel=el('label','Categoria');const cat=el('select');for(const c of ['',...categories]){const o=el('option',c||'Selecione');o.value=c;cat.append(o);}cat.value=r.category;catlabel.append(cat);fields.append(catlabel);
    const img=field(fields,r,'image_url','URL da imagem (opcional)');img.parentElement.className='wide';card.append(fields);
    const cl=el('label');const cf=el('input');cf.type='checkbox';cf.checked=r.confirmed;cl.append(cf,document.createTextNode(' Confirmei que o link é meu e os dados são reais e autorizados.'));card.append(cl);
    const errors=validate(r);const status=el('p',errors.length?errors.join(' · '):'Pronto para publicação');status.className='status'+(errors.length?'':' valid');card.append(status);
    const save=el('button','Salvar revisão');save.className='secondary';save.onclick=()=>work(async()=>{const patch={name:name.value.trim(),price_cents:priceCents(price.value),link_date:date.value||null,category:cat.value,image_url:img.value.trim()||null,confirmed:cf.checked};const updated=await api.edit(r.id,patch);if(!updated.length)throw Error('Item alterado em outra sessão. Atualize.'); await load();report('Revisão salva.');});card.append(save);host.append(card);
  }
}
function enter(){ $('auth').hidden=true;$('workspace').hidden=false;$('logout').hidden=false;$('connection').textContent=demo?'Demonstração':'Admin conectado';}
$('login').onsubmit=e=>{e.preventDefault();work(async()=>{if(!config.key)throw Error('Configuração do catálogo não disponível nesta versão.');api=new BridgeAPI(config);await api.login($('email').value,$('password').value);$('password').value='';demo=false;await load();enter();report('Conectado. Nenhum anúncio será publicado sem confirmação.');});};
$('demo').onclick=()=>work(async()=>{demo=true;api=memory;await load();enter();report('DEMONSTRAÇÃO LOCAL — nenhum dado será enviado ao site.');});
$('logout').onclick=()=>work(async()=>{await api.logout();rows=[];known=[];selected.clear();$('rows').replaceChildren();$('workspace').hidden=true;$('auth').hidden=false;$('logout').hidden=true;$('connection').textContent='Desconectado';report('Sessão encerrada.');});
$('file').onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>5*1024*1024){report('Arquivo acima de 5 MB. Divida em partes.');return;}$('links').value+=($('links').value?'\n':'')+await f.text();e.target.value='';};
$('clear').onclick=()=>{$('links').value='';$('rejected').hidden=true;};
$('enqueue').onclick=()=>work(async()=>{const input=$('links').value;await load();const p=parseLines(input,known);let added=0;const rejected=p.rejected;for(const batch of chunks(p.rows)){const inserted=await api.enqueue(batch);added+=inserted.length;const got=new Set(inserted.map(r=>r.affiliate_url));for(const r of batch)if(!got.has(r.affiliate_url))rejected.push({link:r.affiliate_url,reason:'Duplicado no servidor'});report('Importados até agora: '+added);}
await load();$('rejected').textContent=rejected.map(r=>r.reason+' — '+r.link).join('\n');$('rejected').hidden=!rejected.length;$('links').value='';report(added+' links enfileirados; '+rejected.length+' rejeitados ou duplicados. Revise os dados.');});
$('refresh').onclick=()=>work(load);$('filter').onchange=render;
$('bulk-review').onclick=()=>work(async()=>{const list=rows.filter(r=>r.status==='pending'&&!r.confirmed&&!validate({...r,confirmed:true}).length);if(!list.length){report('Nenhum produto completo para confirmar.');return;}if(!window.confirm('Você conferiu pessoalmente os links e dados reais destes '+list.length+' produtos?'))return;for(const r of list)await api.edit(r.id,{confirmed:true});await load();report(list.length+' revisões confirmadas. Selecione os produtos para publicar.');});
$('select').onclick=()=>{selected=new Set(rows.filter(ready).map(r=>r.id));render();report(selected.size+' produtos prontos selecionados.');};
$('growth-export').onclick=()=>{try{
  if(busy||demo){report('Exportação Growth disponível apenas no Bridge conectado, fora da demonstração.');return;}
  const list=rows.filter(r=>selected.has(r.id)&&ready(r));
  const candidates=list.map(fromBridgeRow).filter(Boolean);
  if(!candidates.length){report('Selecione candidatos comuns, completos e revisados.');return;}
  if(candidates.length>100){report('Selecione até 100 candidatos por arquivo.');return;}
  if(!window.confirm('Exportar '+candidates.length+' candidatos para revisão local? '+(list.length-candidates.length)+' fora do piloto. Confirme que os selecionados elegíveis não são produtos sensíveis. Nenhuma publicação será realizada.'))return;
  const file=makeHandoff('bridge',candidates);
  const url=URL.createObjectURL(new Blob([JSON.stringify(file,null,2)],{type:'application/json'}));
  const a=el('a');a.href=url;a.download='KR-growth-bridge.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  report(candidates.length+' candidatos exportados; importe no Growth Studio e reconfira todos os dados.');
}catch(e){report(e.message||'Falha na exportação Growth.');}};
$('publish').onclick=()=>{const list=rows.filter(r=>selected.has(r.id)&&ready(r));if(!list.length){report('Selecione produtos revisados e salvos.');return;}$('review-summary').textContent=list.length+' produtos serão '+(demo?'simulados':'publicados no catálogo')+'.';$('review-list').replaceChildren(...list.map(r=>el('p',r.name+' · R$ '+(r.price_cents/100).toFixed(2).replace('.',',')+' · '+r.platform)));$('review').showModal();};
$('cancel').onclick=()=>$('review').close();
$('confirm').onclick=()=>work(async()=>{const ids=rows.filter(r=>selected.has(r.id)&&ready(r)).map(r=>r.id);$('review').close();const result=[];for(const batch of chunks(ids)){result.push(...await api.publish(batch));await load();}selected.clear();render();report((demo?'Simulação: ':'Publicação: ')+result.filter(r=>r.outcome==='published').length+' publicados, '+result.filter(r=>r.outcome==='duplicate').length+' duplicados, '+result.filter(r=>r.outcome==='invalid').length+' inválidos. '+(ids.length-result.length)+' não processados.');});
try{const response=await fetch('./config.json',{cache:'no-store'});if(response.ok)config=await response.json();}catch{/* sem configuração: demo */}
report(config.key?'Entre com a conta administrativa.':'Versão de revisão: integração não configurada. Use a demonstração.');
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
