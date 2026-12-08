// Busca a versão nova quando há internet; sem internet, usa a cópia guardada
const PREFIX="jimmy-strength-", CACHE=PREFIX+"v1";
const FILES=["./","manifest.json","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    try{
      const r=await fetch(e.request,e.request.mode==="navigate"?{cache:"no-cache"}:undefined);
      if(r.ok||r.type==="opaque")e.waitUntil(c.put(e.request,r.clone()));
      return r;
    }catch(err){
      const hit=await c.match(e.request)||(e.request.mode==="navigate"?await c.match("./"):null);
      return hit||Response.error();
    }
  })());
});
