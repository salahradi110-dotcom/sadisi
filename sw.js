const C='sixth-os-v11',P='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','app.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png',P+'pdf.min.js',P+'pdf.worker.min.js'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok||r.type=='opaque'){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r})))});
