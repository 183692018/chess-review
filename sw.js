// Petit « serveur » dans le navigateur : ajoute les deux en-têtes exigés par Stockfish
// (les hébergements gratuits ne permettent pas de les régler) et garde le moteur en mémoire.
const CACHE='chess-review-moteur-sf19';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('chess-review-moteur')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==location.origin)return;
  e.respondWith((async()=>{
    let res;
    if(url.pathname.endsWith('.wasm'))res=await (await caches.open(CACHE)).match(url.pathname);
    if(!res)res=await fetch(req);
    if(res.status===0)return res;
    const h=new Headers(res.headers);
    h.set('Cross-Origin-Opener-Policy','same-origin');
    h.set('Cross-Origin-Embedder-Policy','require-corp');
    h.set('Cross-Origin-Resource-Policy','same-origin');
    return new Response(res.body,{status:res.status,statusText:res.statusText,headers:h});
  })());
});
