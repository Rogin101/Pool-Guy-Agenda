const V='angolo-zen-30.12.2026-0240',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('angolo-zen-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname)||u.pathname.endsWith('ver.txt'))return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c)).catch(()=>{});return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
});
async function ntRun(){
  try{
    const c=await caches.open('bz-notif'),rp=await c.match('/__plan'),rs=await c.match('/__shown');
    const plan=rp?await rp.json():{items:[]},shown=rs?await rs.json():[],now=Date.now();
    let ch=false;
    for(const x of (plan.items||[])){
      if(x.at>now||now-x.at>16*36e5||shown.includes(x.id))continue;
      await self.registration.showNotification(x.title,{body:x.body,tag:'bz-'+x.k,icon:'icon-192.png',badge:'icon-192.png'});
      shown.push(x.id);ch=true;
    }
    if(ch)await c.put('/__shown',new Response(JSON.stringify(shown.slice(-40)),{headers:{'content-type':'application/json'}}));
  }catch(e){}
}
self.addEventListener('periodicsync',e=>{if(e.tag==='bz-nt')e.waitUntil(ntRun())});
self.addEventListener('message',e=>{if(e.data&&e.data.bzNt==='run')e.waitUntil(ntRun())});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{
    const c=l.find(x=>x.url.indexOf(self.registration.scope)===0);
    return c?c.focus():clients.openWindow('./');
  }));
});
