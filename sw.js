const CACHE='sjsj-static-v31', AUDIO='sjsj-audio-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('sjsj-static-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
let warming;
self.addEventListener('message',e=>{if(e.data!=='cache-featured-audio')return;e.waitUntil(warming??=(async()=>{try{const c=await caches.open(AUDIO),u=new URL('/media/space-walk.mp3',self.location.origin).href;if(await c.match(u))return;const r=await fetch(u);if(r.status===200)await c.put(u,r)}catch{}finally{warming=null}})())});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin||r.mode==='navigate')return;
 if(u.pathname==='/media/space-walk.mp3'){
 e.respondWith((async()=>{try{const c=await caches.open(AUDIO),hit=await c.match(u.href);if(hit){const range=r.headers.get('range');if(!range)return hit;const m=/^bytes=(\d*)-(\d*)$/.exec(range);if(m&&(m[1]||m[2])){const blob=await hit.blob(),n=blob.size,start=m[1]?Number(m[1]):Math.max(0,n-Number(m[2])),end=m[1]&&m[2]?Math.min(n-1,Number(m[2])):n-1;if(start>=n||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+n,'Content-Length':String(end-start+1)}})}}}catch{}return fetch(r)})());return;
 }
 if(r.headers.has('range')||(!/^\/(assets|gallery|scripts)\//.test(u.pathname)&&u.pathname!=='/style.css'))return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok&&res.status===200){try{await c.put(r,res.clone())}catch{}}return res})());
});