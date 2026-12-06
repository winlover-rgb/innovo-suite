// Shared helpers for the Innovo Ideas Suite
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
