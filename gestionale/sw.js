/* gestionale: prima la rete, poi la copia salvata (per lavorare senza internet) */
const C='tpg-gestionale';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icon-192.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('versione.json'))return;
 const nav=e.request.mode==='navigate';e.respondWith(fetch(nav?new Request(e.request.url,{cache:'no-cache'}):e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(nav?'./':e.request,c)))}return r}).catch(()=>caches.open(C).then(c=>c.match(nav?'./':e.request)).then(r=>r||Response.error())))});
