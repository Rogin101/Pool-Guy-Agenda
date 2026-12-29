const V='poolguy-v3',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=='pg-notif'&&x!=='pg-strade').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c)).catch(()=>{});return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
});
/* notifiche: avvisi programmati dall'app (cache pg-notif) mostrati quando Android risveglia il service worker */
async function ntRun(){
  try{
    const c=await caches.open('pg-notif'),rp=await c.match('/__plan'),rs=await c.match('/__shown');
    const plan=rp?await rp.json():{items:[]},shown=rs?await rs.json():[],now=Date.now();
    let ch=false;
    for(const x of (plan.items||[])){
      if(x.at>now||now-x.at>18*36e5||shown.includes(x.id))continue;
      await self.registration.showNotification(x.title,{body:x.body,tag:'pg-'+x.k,icon:'icon-192.png',badge:'icon-192.png',data:{tab:x.tab||''}});
      shown.push(x.id);ch=true;
    }
    if(ch)await c.put('/__shown',new Response(JSON.stringify(shown.slice(-80)),{headers:{'content-type':'application/json'}}));
  }catch(e){}
}
self.addEventListener('periodicsync',e=>{if(e.tag==='pg-nt')e.waitUntil(ntRun())});
self.addEventListener('message',e=>{if(e.data&&e.data.pgNt==='run')e.waitUntil(ntRun())});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const tab=(e.notification.data||{}).tab||'';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{
    const c=l.find(x=>x.url.indexOf(self.registration.scope)===0)||l[0];
    if(c){if(tab)c.postMessage({pgTab:tab});return c.focus()}
    return clients.openWindow('./'+(tab?'?tab='+encodeURIComponent(tab):''));
  }));
});
