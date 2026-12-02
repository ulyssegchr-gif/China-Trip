/* Offline support: everything the app needs (about 14 MB, mostly map data) is saved on install,
   then served from the device. Bump VERSION whenever the app or data changes. */
const VERSION='china-trip-v4',PHOTOS='china-trip-photos';
const FILES=['./','index.html','css/app.css','js/d3.min.js','js/cities.js','js/photos.js','js/flag.js','js/map.js','js/app.js','manifest.webmanifest',
  'icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','icons/maskable-512.png',
  'data/region.js','sat/z4.jpg','sat/z5.jpg','sat/z6.jpg','sat/z7.jpg','sat/z8prd.jpg','sat/z8sh.jpg','data/hk.js','data/sz.js','data/gz.js','data/sh.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k!==PHOTOS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()).then(tell));});
async function tell(){const has=await caches.open(VERSION).then(c=>c.match('data/sh.js'));if(!has)return;(await self.clients.matchAll()).forEach(c=>c.postMessage('cached'));}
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
