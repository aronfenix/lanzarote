// Guarda la web para abrirla sin cobertura y recibe lo que se comparte desde otras apps
const V='lz-1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(['./','config.js','icon-192.png','fonts/bowlby.woff2','fonts/figtree.woff2'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=='compartido').map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method==='POST'&&u.origin===location.origin&&u.pathname.endsWith('/compartir')){
    e.respondWith((async()=>{const f=await r.formData(),c=await caches.open('compartido');
      await c.put('datos',new Response(JSON.stringify({title:f.get('title'),text:f.get('text'),url:f.get('url')})));
      const p=f.get('foto');if(p&&p.size)await c.put('foto',new Response(p));
      return Response.redirect('./?shared=1',303)})());return}
  if(r.method!=='GET')return;
  if(u.origin!==location.origin)return;
  e.respondWith(fetch(r).then(x=>{if(x.ok){const k=x.clone();caches.open(V).then(c=>c.put(r.mode==='navigate'?'./':r,k))}return x})
    .catch(()=>caches.match(r.mode==='navigate'?'./':r,{ignoreSearch:true})));
});
