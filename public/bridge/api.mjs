export class BridgeAPI {
  constructor(config, fetcher=fetch) {
    if(config.url!=='https://olmgjuwhoofxvyypnmnp.supabase.co'||!config.key) throw Error('Configuração do catálogo não confirmada.');
    this.config=config;this.fetcher=fetcher;this.token=null;
  }
  async call(path, method='GET', body, auth=true, prefer) {
    if(auth&&!this.token)throw Error('Entre na sua conta.');
    const h={apikey:this.config.key,'Content-Type':'application/json'};
    if(auth)h.Authorization='Bearer '+this.token;
    if(prefer)h.Prefer=prefer;
    const res=await this.fetcher(this.config.url+path,{method,headers:h,body:body===undefined?undefined:JSON.stringify(body),redirect:'error',cache:'no-store'});
    if(!res.ok) { if(res.status===401)this.token=null; throw Error('Solicitação recusada ('+res.status+'). Confira a sessão e configuração.'); }
    const raw=await res.text();return raw?JSON.parse(raw):null;
  }
  async login(email,password) {
    const data=await this.call('/auth/v1/token?grant_type=password','POST',{email,password},false);
    this.token=data.access_token;
    try { if(await this.call('/rest/v1/rpc/is_admin','POST',{})!==true)throw Error('Conta sem acesso administrativo.'); }
    catch(e){this.token=null;throw e;}
  }
  async logout(){try{if(this.token)await this.call('/auth/v1/logout?scope=local','POST');}finally{this.token=null;}}
  async list(table,select='*') {
    const rows=[];
    for(let offset=0;;offset+=200){
      const page=await this.call('/rest/v1/'+table+'?select='+encodeURIComponent(select)+'&order=id.asc&limit=200&offset='+offset);
      rows.push(...page);if(page.length<200)return rows;
    }
  }
  async enqueue(rows){return this.call('/rest/v1/kr_bridge_queue?on_conflict=affiliate_url','POST',rows,true,'resolution=ignore-duplicates,return=representation');}
  async edit(id,fields){return this.call('/rest/v1/kr_bridge_queue?id=eq.'+encodeURIComponent(id)+'&status=eq.pending','PATCH',fields,true,'return=representation');}
  async publish(ids){return this.call('/rest/v1/rpc/kr_bridge_publish','POST',{p_ids:ids});}
}
