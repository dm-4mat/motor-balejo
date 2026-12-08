const CACHE='kbalejo-v18';
const ARQ=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png',
 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(ARQ.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).pathname.startsWith('/api/')||/supabase\.co$/.test(new URL(e.request.url).hostname))return;
  const html=e.request.mode==='navigate'||/\/($|index\.html|sw\.js|nuvem\.js)/.test(new URL(e.request.url).pathname);
  if(html){e.respondWith(fetch(e.request,{cache:'no-store'}).then(n=>{if(n&&n.ok){const cp=n.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return n}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));return}
  e.respondWith(caches.match(e.request).then(r=>{const rede=fetch(e.request).then(n=>{if(n&&n.ok){const cp=n.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return n}).catch(()=>r);return r||rede}))});
