// Shared helpers for the Innovo Ideas Suite
const API_BASE = 'https://innovo-suite-api.vercel.app';
// SyncStore: data apps read/write the shared Neon DB through the API,
// with localStorage as an offline cache/seed so the app works without a network.
const SyncStore = {
  async load(app, coll, key, seed){
    let local = Store.read(key, null);
    try{
      const r = await fetch(`${API_BASE}/api/${app}/${coll}`);
      if(r.ok){
        const j = await r.json();
        const items = (j.items || []).map(it => { const {created_at, ...rest} = it; return rest; });
        if(items.length){ Store.write(key, items); return items; }
        if(local && local.length) return local;
        // first sync: seed the shared DB with the built-in demo data, then re-read with server ids
        for(const it of seed){ try{ await this.create(app, coll, it); }catch(e){} }
        try{
          const r2 = await fetch(`${API_BASE}/api/${app}/${coll}`);
          if(r2.ok){
            const j2 = await r2.json();
            const items2 = (j2.items || []).map(it => { const {created_at, ...rest} = it; return rest; });
            if(items2.length){ Store.write(key, items2); return items2; }
          }
        }catch(e){}
        return seed;
      }
    }catch(e){}
    return local ?? seed;
  },
  async create(app, coll, obj){
    const r = await fetch(`${API_BASE}/api/${app}/${coll}`, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(obj)});
    if(!r.ok) throw new Error('api create failed');
    return r.json();
  },
  async update(app, coll, id, obj){
    const r = await fetch(`${API_BASE}/api/${app}/${coll}/${id}`, {method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(obj)});
    if(!r.ok) throw new Error('api update failed');
    return r.json();
  },
  async remove(app, coll, id){
    const r = await fetch(`${API_BASE}/api/${app}/${coll}/${id}`, {method:'DELETE'});
    if(!r.ok) throw new Error('api delete failed');
    return r.json();
  }
};
const Lang = {
  get(){ return localStorage.getItem('innovo-lang') || 'ar'; },
  set(l){ localStorage.setItem('innovo-lang', l); location.reload(); },
  apply(dict){
    const l = this.get();
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i]').forEach(el=>{
      const k = el.getAttribute('data-i');
      if(dict[l] && dict[l][k] !== undefined) el.innerHTML = dict[l][k];
    });
    const lb = document.getElementById('langBtn');
    if(lb) lb.textContent = l === 'ar' ? 'English' : 'العربية';
    return l;
  }
};
const Store = {
  read(k, d){ try{ const v = JSON.parse(localStorage.getItem(k)); return v ?? d; }catch(e){ return d; } },
  write(k, v){ localStorage.setItem(k, JSON.stringify(v)); }
};
function $(s, r){ return (r||document).querySelector(s); }
function $all(s, r){ return [...(r||document).querySelectorAll(s)]; }
function esc(s){ return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function todayISO(){ return new Date().toISOString().slice(0,10); }
function daysBetween(a, b){ return Math.round((new Date(b) - new Date(a)) / 86400000); }
if('serviceWorker' in navigator){
  const swUrl = (document.querySelector('link[rel="manifest"]') ? '../../sw.js' : 'sw.js');
  navigator.serviceWorker.register(swUrl).catch(()=>{});
}
