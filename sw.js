const CACHE='sjsj-static-v21';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('sjsj-static-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin||r.headers.has('range')||r.mode==='navigate')return;
 if(!/^\/(assets|gallery|scripts)\//.test(u.pathname)&&u.pathname!=='/style.css')return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok&&res.status===200){try{await c.put(r,res.clone())}catch{}}return res})());
});