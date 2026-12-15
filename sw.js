/* Offline support, and always the newest version when online.
   - The page, the code and the pictures come from the network first (a 4 s limit), so whoever opens the link
     gets the latest site; the copy saved on the device is used only offline or on a very slow connection.
   - The big map data (about 14 MB) stays on the device; when VERSION changes, only the files that really
     changed on the server are downloaded again (the others are checked with their ETag and kept).
   - When a new version takes over, open pages are told; a page of this version or later decides when to
     reload (at once if just opened or in the background, else when the person comes back to it);
     an older page that does not answer is reloaded.
   Bump VERSION, and the app-version line in index.html, whenever the app or data changes. */
const VERSION='china-trip-v33',PHOTOS='china-trip-photos';
const FILES=['./','index.html','app.css','cities.js','photos.js','landing.js','finale.js','numbers.js','daily.js','speak.js','phone.js','transitions.js','courierprime.woff2','courierprime-italic.woff2','splash.js','barlow-500.woff2','barlow-600.woff2','barlow-700.woff2','map.js','app.js','manifest.webmanifest',
  'icon-192.png','icon-512.png','apple-touch-icon.png','maskable-512.png',
  'sh3d.webp','hk3d.webp','sz3d.webp','gz3d.webp','gzct.webp'];
// the laptop maps (about 15 MB): saved only when a laptop page asks for them; the phone version has no maps,
// so phones never download them (and drop them if an older version had saved them)
const MAPS=['d3.min.js','region.js','z4.jpg','z5.jpg','z6.jpg','z7.jpg','z8prd.jpg','z8sh.jpg','hk.js','sz.js','gz.js','sh.js'];
// big files that rarely change: served from the device; refreshed only when VERSION changes
const BIG=/\/((hk|sz|gz|sh|region|d3\.min)\.js|z[0-9a-z]+\.jpg|[^/]+\.woff2|(icon|maskable)-\d+\.png|apple-touch-icon\.png)$/;

// an answer with no content (the host once served empty files for a while) is never saved or used when a real copy exists
const empty=async r=>{try{return r.status===200&&(await r.clone().arrayBuffer()).byteLength===0;}catch(_){return false;}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function getFile(f){for(let i=0;i<4;i++){
  const r=await fetch(new Request(f,{cache:'reload'}));if(!r.ok)throw new Error(f+' '+r.status);
  if(!(await empty(r)))return r;await wait(2000*(i+1));}
  throw new Error(f+' came back empty');}

// save every file; keep the old copy of a file the server says has not changed (same ETag)
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const cache=await caches.open(VERSION),olds=(await caches.keys()).filter(k=>k!==VERSION&&k!==PHOTOS);
  const old=async f=>{for(const k of olds){const r=await (await caches.open(k)).match(f);if(r)return r;}return null;};
  await Promise.all(FILES.map(async f=>{
    let prev=await old(f);if(prev&&await empty(prev))prev=null;const tag=prev&&prev.headers.get('ETag');
    if(tag){try{const r=await fetch(f,{cache:'no-store',headers:{'If-None-Match':tag}});
      if(r.status===304){await cache.put(f,prev);return;}
      if(r.ok&&!(await empty(r))){await cache.put(f,r);return;}}catch(_){}}
    await cache.put(f,await getFile(f));}));
  await Promise.all(MAPS.map(async f=>{
    const prev=await old(f);if(!prev||await empty(prev))return;const tag=prev.headers.get('ETag');
    try{const r=await fetch(f,{cache:'no-store',headers:tag?{'If-None-Match':tag}:{}});
      if(r.status===304)await cache.put(f,prev);else if(r.ok&&!(await empty(r)))await cache.put(f,r);}catch(_){}}));
  await self.skipWaiting();})());});

self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const ks=await caches.keys(),update=ks.some(k=>k!==VERSION&&k!==PHOTOS);
  await Promise.all(ks.filter(k=>k!==VERSION&&k!==PHOTOS).map(k=>caches.delete(k)));
  await self.clients.claim();await tell();
  if(update)await newVersion();})());});

// tell open pages a new version is here; a page that does not answer within 2.5 s (an older version) is reloaded
async function newVersion(){
  const cs=await self.clients.matchAll({type:'window'});
  await Promise.all(cs.map(c=>new Promise(done=>{
    const ch=new MessageChannel();let ok=false;ch.port1.onmessage=()=>{ok=true;done();};
    try{c.postMessage({t:'new-version',v:VERSION},[ch.port2]);}catch(_){}
    setTimeout(()=>{if(!ok&&c.navigate)c.navigate(c.url).catch(()=>{});done();},2500);})));
}
async function tell(){const has=await caches.open(VERSION).then(c=>c.match('sh.js'));if(!has)return;(await self.clients.matchAll()).forEach(c=>c.postMessage('cached'));}
async function saveMaps(){const c=await caches.open(VERSION);
  for(const f of MAPS){if(await c.match(f))continue;try{await c.put(f,await getFile(f));}catch(_){return;}}
  await tell();}
async function dropMaps(){const c=await caches.open(VERSION);await Promise.all(MAPS.map(f=>c.delete(f)));}
self.addEventListener('message',e=>{
  if(e.data==='status')e.waitUntil(tell());
  else if(e.data==='maps')e.waitUntil(saveMaps());
  else if(e.data==='nomaps')e.waitUntil(dropMaps());});

// network first, saved copy as the fallback (offline, error, or no answer within 4 s)
function fresh(req,key){return new Promise(resolve=>{
  let sent=false;const send=r=>{if(!sent){sent=true;resolve(r);}};
  const saved=()=>caches.match(key,{ignoreSearch:true});
  const t=setTimeout(()=>saved().then(r=>{if(r)send(r);}),4000);
  fetch(req).then(async res=>{
    if(await empty(res)){const s=await saved();if(s&&!(await empty(s))){clearTimeout(t);send(s);return;}}
    clearTimeout(t);
    if(res.ok&&res.type==='basic'&&!(await empty(res))){const cp=res.clone();caches.open(VERSION).then(c=>c.put(key,cp)).catch(()=>{});}
    // a page must not be answered with a redirected response: pass on its content instead
    if(res.redirected&&req.mode==='navigate')res.blob().then(b=>send(new Response(b,{status:res.status,headers:res.headers})));
    else send(res);
  }).catch(()=>{clearTimeout(t);saved().then(r=>send(r||Response.error()));});
});}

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
  if(req.mode==='navigate'){e.respondWith(fresh(new Request(url.href,{cache:'no-cache'}),'index.html'));return;}
  if(BIG.test(url.pathname)){
    e.respondWith(caches.match(req,{ignoreSearch:true}).then(async r=>(r&&!(await empty(r)))?r:fetch(req).then(async res=>{if(res.ok&&!(await empty(res))){const cp=res.clone();caches.open(VERSION).then(c=>c.put(req,cp));}return res;})));
    return;
  }
  e.respondWith(fresh(new Request(req,{cache:'no-cache'}),url.pathname.replace(/^.*\//,'')||'index.html'));
});
