// guarda o site no aparelho para abrir sem internet; com internet, busca sempre a versão nova
const C='acs-v1',BASE=['./','manifest.webmanifest','icone-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('acs-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(C).then(async c=>{const g=await c.match(r.url);if(g)return g;const n=await fetch(r);c.put(r.url,n.clone());return n}));return}
  const raiz=new URL('./',self.location).href,pg=u.origin+u.pathname;
  if(r.mode==='navigate'&&(pg===raiz||pg===raiz+'index.html')){
    e.respondWith((async()=>{const c=await caches.open(C),g=await c.match('./');
      const rede=fetch(r).then(n=>{if(n.ok)e.waitUntil(c.put('./',n.clone()));return n});
      if(!g)return rede;
      rede.catch(()=>{});
      return Promise.race([rede.then(n=>n.ok?n:g,()=>g),new Promise(s=>setTimeout(()=>s(g),4000))])})());return}
  if(BASE.slice(1).some(b=>pg===raiz+b))e.respondWith(fetch(r).catch(()=>caches.match(pg)));
});
