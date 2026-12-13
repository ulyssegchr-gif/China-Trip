/* Offline support: everything the app needs (about 14 MB, mostly map data) is saved on install,
   then served from the device. Bump VERSION whenever the app or data changes. */
const VERSION='china-trip-v20',PHOTOS='china-trip-photos';
const FILES=['./','index.html','app.css','d3.min.js','cities.js','photos.js','flag.js','landing.js','finale.js','numbers.js','splash.js','barlow-500.woff2','barlow-600.woff2','barlow-700.woff2','map.js','app.js','manifest.webmanifest',
  'icon-192.png','icon-512.png','apple-touch-icon.png','maskable-512.png',
  'region.js','z4.jpg','z5.jpg','z6.jpg','z7.jpg','z8prd.jpg','z8sh.jpg','hk.js','sz.js','gz.js','sh.js','sh3d.webp','hk3d.webp','sz3d.webp','gz3d.webp','gzct.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k!==PHOTOS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()).then(tell));});
async function tell(){const has=await caches.open(VERSION).then(c=>c.match('sh.js'));if(!has)return;(await self.clients.matchAll()).forEach(c=>c.postMessage('cached'));}
self.addEventListener('message',e=>{if(e.data==='status')tell();});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  // landmark photos: Wikipedia answers and the images themselves are kept so they also show offline
  if(/(^|\.)wikipedia\.org$|^upload\.wikimedia\.org$/.test(url.hostname)){
    e.respondWith(caches.open(PHOTOS).then(async c=>{
      const hit=await c.match(req);if(hit)return hit;
      try{const res=await fetch(req);if(res.ok)c.put(req,res.clone()).catch(()=>{});return res;}catch(err){return Response.error();}
    }));
    return;
  }
  if(url.origin!==location.origin)return;
  if(req.mode==='navigate'){e.respondWith(caches.match('index.html').then(r=>r||fetch(req)));return;}
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(r=>r||fetch(req).then(res=>{if(res.ok){const cp=res.clone();caches.open(VERSION).then(c=>c.put(req,cp));}return res;})));
});
