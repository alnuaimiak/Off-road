/* دروب أبو خالد — service worker: يشغّل التطبيق بدون إنترنت */
const V='barr-v94';
const SHELL=['./','./index.html','./manifest.json','./reserves.json','./icon-192.png','./icon-512.png','./logo-112.png','./icon-maskable-512.png','https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'];
const TILE_HOSTS=['server.arcgisonline.com','tile.opentopomap.org','a.tile.opentopomap.org','b.tile.opentopomap.org','c.tile.opentopomap.org','tile.openstreetmap.org'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(new Request(u,{mode:u.startsWith('http')?'no-cors':'same-origin'})).catch(()=>{}))))); self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='barr-tiles'&&k!=='barr-api'&&k!=='barr-desert').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function netFirst(req,cacheName){const c=await caches.open(cacheName);try{const same=new URL(req.url).origin===location.origin;const r=await(same?fetch(req.url,{cache:'no-cache',credentials:'same-origin'}):fetch(req));if(r&&(r.ok||r.type==='opaque'))c.put(req,r.clone());return r}catch(e){const m=await c.match(req,{ignoreSearch:true});if(m)return m;throw e}}
async function cacheFirst(req,cacheName){const c=await caches.open(cacheName);const m=await c.match(req);if(m)return m;const r=await fetch(req);if(r&&(r.ok||r.type==='opaque'))c.put(req,r.clone());return r}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
 if(u.origin===location.origin&&(u.pathname.includes('/desert/')||u.pathname.includes('/tracks/'))&&!u.pathname.endsWith('index.json')){e.respondWith(cacheFirst(req,'barr-desert'));return}
 if(u.origin===location.origin){e.respondWith(netFirst(req,V));return}
 if(TILE_HOSTS.includes(u.hostname)){e.respondWith(cacheFirst(req,'barr-tiles'));return}
 if(u.hostname==='unpkg.com'||(u.hostname.endsWith('gstatic.com')&&u.hostname!=='maps.gstatic.com')||u.hostname==='fonts.googleapis.com'){e.respondWith(cacheFirst(req,V));return}
 if(u.hostname==='api.open-meteo.com'||u.hostname==='router.project-osrm.org'){e.respondWith(netFirst(req,'barr-api'));return}
});
