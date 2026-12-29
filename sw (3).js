const C='sixth-os-v13',P='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const LOCAL=['./','index.html','app.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll([...LOCAL.map(u=>new Request(u,{cache:'reload'})),P+'pdf.min.js',P+'pdf.worker.min.js'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('sixth-os-')&&n!=C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
const keep=(req,r)=>{if(r.ok||r.type=='opaque'){const x=r.clone();caches.open(C).then(c=>c.put(req,x))}return r};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!='GET')return;
const cached=()=>caches.open(C).then(c=>c.match(q));
e.respondWith(new URL(q.url).origin==location.origin
?fetch(q,{cache:'no-cache'}).then(r=>r.ok?keep(q,r):cached().then(h=>h||r)).catch(cached)
:cached().then(h=>h||fetch(q).then(r=>keep(q,r))))});
