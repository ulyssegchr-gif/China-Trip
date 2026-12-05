/* Landmark photos from Wikipedia / Wikimedia Commons.
   The visitor's browser asks Wikipedia for each place's lead photo (free-licence images only) and for the
   photographer and licence, which are shown on the photo. Results are remembered on the device, and the
   offline service worker keeps the images, so photos already seen still show without internet.
   A place with no photo, or no connection, simply shows its text. */
(function(){
const KEY='trip-photos-v1',MISS_TTL=3*864e5,SIZE=640;
let store={};try{store=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){store={};}
let saveT=0;const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(store));}catch(e){}},200);};
const text=h=>{if(!h)return'';try{return(new DOMParser().parseFromString(String(h),'text/html').body.textContent||'').replace(/\s+/g,' ').trim();}catch(e){return'';}};
const split=k=>{const m=/^([a-z]{2,3}):(.+)$/.exec(k);return m?[m[1],m[2]]:['en',k];};

const pending={},waiting={},queue=new Set();let timer=0;
function one(key){
  const s=store[key];
  if(s&&s.src)return Promise.resolve(s);
  if(s&&s.miss&&Date.now()-s.t<MISS_TTL)return Promise.resolve(null);
  if(pending[key])return pending[key];
  return pending[key]=new Promise(res=>{(waiting[key]=waiting[key]||[]).push(res);queue.add(key);clearTimeout(timer);timer=setTimeout(flush,25);});
}
function done(key,v,keep){
  if(keep!==false){store[key]=v?Object.assign({t:Date.now()},v):{miss:1,t:Date.now()};save();}
  (waiting[key]||[]).forEach(f=>f(v));delete waiting[key];delete pending[key];
}
function flush(){
  const by={};[...queue].forEach(k=>{const[l,t]=split(k);(by[l]=by[l]||[]).push([k,t]);});queue.clear();
  for(const l in by)for(let i=0;i<by[l].length;i+=40)batch(l,by[l].slice(i,i+40));
}
const api=(lang,params)=>`https://${lang}.wikipedia.org/w/api.php?`+new URLSearchParams(Object.assign({action:'query',format:'json',formatversion:'2',origin:'*'},params));
async function batch(lang,list){
  if(navigator.onLine===false){list.forEach(([k])=>done(k,null,false));return;}
  try{
    const p={prop:'pageimages',piprop:'thumbnail|name',pithumbsize:String(SIZE),pilicense:'free',redirects:'1',titles:list.map(x=>x[1]).join('|')};
    if(lang==='zh')p.converttitles='1';
    const q=(await (await fetch(api(lang,p))).json()).query||{};
    const follow=t=>{for(const a of [q.normalized,q.converted,q.redirects])if(a)for(const m of a)if(m.from===t){t=m.to;break;}return t;};
    const pages={};(q.pages||[]).forEach(pg=>pages[pg.title]=pg);
    const found=list.map(([k,t])=>{const pg=pages[follow(t)];
      return[k,pg&&pg.thumbnail&&pg.pageimage?{src:pg.thumbnail.source,w:pg.thumbnail.width,h:pg.thumbnail.height,file:pg.pageimage,lang}:null];});
    // who took each photo, and its licence
    const files=[...new Set(found.filter(f=>f[1]).map(f=>'File:'+f[1].file))],meta={};let metaOk=!files.length;
    if(files.length){
      try{
        const q2=(await (await fetch(api(lang,{prop:'imageinfo',iiprop:'extmetadata',iiextmetadatafilter:'Artist|LicenseShortName',titles:files.join('|')}))).json()).query||{};
        const back={};(q2.normalized||[]).forEach(m=>back[m.to]=m.from);
        (q2.pages||[]).forEach(pg=>{const ii=pg.imageinfo&&pg.imageinfo[0],em=(ii&&ii.extmetadata)||{};
          meta[back[pg.title]||pg.title]={by:text(em.Artist&&em.Artist.value).slice(0,70),lic:text(em.LicenseShortName&&em.LicenseShortName.value)};});
        metaOk=true;
      }catch(e){}
    }
    found.forEach(([k,v])=>{
      if(!v)return done(k,null);
      const m=meta['File:'+v.file];if(m){v.by=m.by;v.lic=m.lic;}
      done(k,v,metaOk); // without the credit, show it now but ask again next time
    });
  }catch(e){list.forEach(([k])=>done(k,null,false));}
}
/* w: "Title", "zh:标题", or alternatives "A||zh:B" tried in order */
function get(w){
  if(!w)return Promise.resolve(null);
  return w.split('||').reduce((p,k)=>p.then(r=>r||one(k)),Promise.resolve(null));
}
function peek(w){ // what we already know without asking: a photo, null (none), or undefined (not asked yet)
  if(!w)return null;let unknown=false;
  for(const k of w.split('||')){const s=store[k];if(s&&s.src)return s;if(!(s&&s.miss))unknown=true;}
  return unknown?undefined:null;
}
const fileUrl=v=>`https://${v.lang}.wikipedia.org/wiki/File:${encodeURIComponent(v.file)}`;
function creditText(v){return ((window.TRIP_UI||{}).photo||'Photo: ')+[v.by||'Wikimedia Commons',v.lic].filter(Boolean).join(' · ');}
/* Fill a photo box (an element with aspect-ratio set in CSS). link: make the credit a link to the file page. */
function fill(box,w,link,onChange){
  if(!box||box.dataset.filled)return;box.dataset.filled='1';
  const known=peek(w);
  if(known===null){box.classList.add('none');onChange&&onChange();return;}
  box.classList.add('wait');
  get(w).then(v=>{
    if(!v){box.classList.remove('wait');box.classList.add('none');onChange&&onChange();return;}
    const img=new Image();img.alt='';img.decoding='async';img.crossOrigin='anonymous'; // a CORS image can be kept for offline use
    img.onload=()=>{box.classList.remove('wait');box.classList.add('ok');onChange&&onChange();};
    img.onerror=()=>{if(img.crossOrigin){img.removeAttribute('crossorigin');img.src=v.src;return;}
      box.classList.remove('wait');box.classList.add('none');onChange&&onChange();};
    img.src=v.src;box.appendChild(img);
    const c=document.createElement(link?'a':'small');c.className='cr';c.textContent=creditText(v);
    if(link){c.href=fileUrl(v);c.target='_blank';c.rel='noopener';}
    box.appendChild(c);
  });
}
/* Ask for every place's photo once, then warm the image cache so photos also work offline later. */
function prefetch(cities){
  if(navigator.onLine===false||(navigator.connection&&navigator.connection.saveData))return;
  const all=[];cities.forEach(c=>c.places.forEach(p=>{if(p.w)all.push(get(p.w));}));
  Promise.all(all).then(list=>{let i=0;const next=()=>{const v=list[i++];if(i>list.length)return;if(!v)return next();const im=new Image();im.crossOrigin='anonymous';im.onload=im.onerror=()=>setTimeout(next,60);im.src=v.src;};for(let n=0;n<3;n++)next();});
}
window.TripPhotos={get,peek,fill,prefetch,creditText};
})();
