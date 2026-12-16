/* App shell: landing, side bar, pages, routing with animated transitions, offline install. */
(function(){
const $=id=>document.getElementById(id),esc=window.TRIP_ESC,PIN=window.TRIP_PIN;
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow=()=>matchMedia('(max-width:900px)').matches;
const phone=()=>!!window.TRIP_PHONE;   // the phone version: a dock at the bottom instead of the side bar
const CITIES=TRIP.cities,UI=window.TRIP_UI;
let toastTimer=0;
function toast(msg){const t=$('toast');t.textContent=msg;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,4200);}

/* ---------- language: French by default, English on request; the choice is remembered on this device ---------- */
function setLang(l){if(l===window.TRIP_LANG)return;try{localStorage.setItem('trip-lang',l);}catch(e){}location.reload();}
function langSwitch(id){const g=$(id);if(!g)return;g.setAttribute('aria-label',UI.langLabel);
  g.innerHTML=['fr','en'].map(l=>`<button type="button" lang="${l}" data-l="${l}" aria-pressed="${l===window.TRIP_LANG}">${l.toUpperCase()}</button>`).join('');
  g.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b)setLang(b.dataset.l);});}
langSwitch('lang');langSwitch('lang2');window.TRIP_LANGSWITCH=langSwitch;

/* ---------- landing ---------- */
document.querySelector('.land-dates').textContent=UI.landDates;
$('enter').firstChild.textContent=(phone()?(window.TRIP_LANG==='en'?'Explore':'Découvrir'):UI.enter)+' ';   // short on a phone, so the board's title keeps its room
document.querySelector('.brand small').textContent=UI.landDates;
document.querySelector('.brand').setAttribute('aria-label',UI.home);$('menu').setAttribute('aria-label',UI.menu);
function landingOn(){ $('landing').hidden=false; TripLanding.start(); }
function landingOff(){ $('landing').hidden=true; TripLanding.stop(); }
TripPhone.flags($('miniflag'),true);   // the flag of the side bar: China, Hong Kong, Macau, in turn

/* ---------- side bar ---------- */
const ICON_HOME='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>';
const ICON_INFO='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>';
const ICON_DAY='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/><circle cx="12" cy="15" r="1.4" fill="currentColor" stroke="none"/></svg>';
const DTN=window.TRIP_LANG==='en'?'Daily program':'Programme du jour';
$('nav').innerHTML=`<a href="#home" data-r="home"><span class="ic">${ICON_HOME}</span><span class="t">${esc(UI.home)}</span></a>
  <a href="#the-trip" data-r="the-trip"><span class="ic">${ICON_INFO}</span><span class="t">${esc(UI.trip)}<small>${esc(UI.tripNav)}</small></span></a>
  <a href="#today" data-r="today"><span class="ic">${ICON_DAY}</span><span class="t">${esc(DTN)}</span></a><hr>`+
  CITIES.map(c=>`<a href="#${c.slug}" data-r="${c.slug}" data-city="${c.id}"><span class="ic">${c.short}</span><span class="t">${esc(c.name)}<small>${esc(c.dates)} · ${c.nights} ${esc(UI.nights)}</small></span></a>
  <div class="sub" data-sub="${c.id}" hidden><a href="#${c.slug}" data-r="${c.slug}">${esc(UI.map)}</a><a href="#${c.slug}-guide" data-r="${c.slug}-guide">${esc(UI.guide)}</a></div>`).join('');
$('sidefoot').textContent=UI.foot;
function setDrawer(open){document.body.classList.toggle('drawer',open);$('menu').setAttribute('aria-expanded',open);}
$('menu').onclick=()=>setDrawer(!document.body.classList.contains('drawer'));
$('scrim').onclick=()=>setDrawer(false);
// swipe the drawer closed
let sx=null;$('side').addEventListener('touchstart',e=>{sx=e.touches[0].clientX;},{passive:true});
$('side').addEventListener('touchend',e=>{if(sx!==null&&e.changedTouches[0].clientX-sx<-50)setDrawer(false);sx=null;});

/* ---------- pages ---------- */
const pages=$('pages'),maps={};
const keyHtml=`<div class="key"><span>${PIN('#e5372f','#fff')}${esc(UI.keyHotel)}</span><span>${PIN('#fff','#10183a')}${esc(UI.keyPlaces)}</span></div>`;
function el(html){const d=document.createElement('div');d.innerHTML=html.trim();return d.firstChild;}
const before=el(`<section class="page" data-page="the-trip" hidden><header class="phead"><div><h1>${esc(UI.trip)}</h1><p class="sub">${esc(UI.tripSub)}</p></div></header>
  <div class="guide"><article>${TRIP.tripPage}</article>
  <aside class="facts"><h3>${esc(UI.glance)}</h3><dl><dt>${esc(UI.traveller)}</dt><dd>Ulysse</dd><dt>${esc(UI.datesL)}</dt><dd>${esc(UI.datesV)}</dd>${CITIES.map(c=>`<dt>${esc(c.name)} · ${c.nights} ${esc(UI.nights)}</dt><dd>${esc(c.dates)} · ${esc(c.hotel)}</dd>`).join('')}<dt>${esc(UI.total)}</dt><dd>${esc(UI.t(UI.totalV,{n:CITIES.reduce((a,c)=>a+c.nights,0)}))}</dd></dl></aside></div></section>`);
if(window.TripSpeak)TripSpeak.decorate(before);
pages.appendChild(before);pages.appendChild(TripDaily.page);
const PH=TripPhone.build(CITIES,UI);pages.appendChild(PH.guides);pages.appendChild(PH.follow);
const dayPage=r=>r==='today'?TripDaily.page:r==='guides'?PH.guides:r==='follow'?PH.follow:null;
CITIES.forEach(c=>{
  const s=el(`<section class="page" data-page="${c.slug}" data-city="${c.id}" hidden>
    <header class="phead"><div><h1>${esc(c.name)}<span class="zh">${c.zh}</span></h1><p class="sub">${esc(c.sub)}</p><p class="live" data-live="${c.id}"></p></div>
      <div class="headright"><nav class="tabs" aria-label="${esc(UI.t(UI.views,{name:c.name}))}"><i></i><a href="#${c.slug}" data-tab="map">${esc(UI.map)}</a><a href="#${c.slug}-guide" data-tab="guide">${esc(UI.guide)}</a></nav>${keyHtml}</div></header>
    <div class="pane-map"></div>
    <div class="pane-guide guide" hidden><article>${c.guide}</article><aside class="facts"><h3>${esc(UI.glance)}</h3><dl>${c.facts.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></aside></div>
  </section>`);
  pages.appendChild(s);
  s.querySelector('.pane-guide').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b||phone())return;pendingFocus={city:c.id,i:+b.dataset.go};location.hash='#'+c.slug;});
});
let pendingFocus=null,current=null,flight=null;
function fillPhotos(root){if(window.TripPhotos)root.querySelectorAll('.ph[data-ph]').forEach(b=>{const[c,i]=b.dataset.ph.split(':');const p=CITIES.find(x=>x.id===c).places[+i];TripPhotos.fill(b,p.w);});}

function moveTabs(sec,tab){
  const nav=sec.querySelector('.tabs'),a=nav.querySelector(`[data-tab="${tab}"]`),i=nav.querySelector('i');
  nav.querySelectorAll('a').forEach(x=>x.classList.toggle('on',x===a));
  requestAnimationFrame(()=>{i.style.left=a.offsetLeft+'px';i.style.width=a.offsetWidth+'px';});
}
function parse(hash){
  const r=(hash||'').replace(/^#/,'')||'home';
  if(r==='before-you-go')return{r:'the-trip'};
  if(r==='home'||r==='the-trip'||r==='today'||r==='guides'||r==='follow')return{r};
  for(const c of CITIES){if(r===c.slug)return phone()?{r:c.slug+'-guide',city:c,tab:'guide'}:{r,city:c,tab:'map'};/* no maps on a phone */if(r===c.slug+'-guide')return{r,city:c,tab:'guide'};}
  return{r:'home'};
}
function apply(route,from){
  // side bar state
  document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.r===route.r||!!(route.city&&a.dataset.city===route.city.id)));
  document.querySelectorAll('#nav .sub').forEach(s=>s.hidden=!(route.city&&s.dataset.sub===route.city.id));
  if(route.r==='home'){TripDaily.hide();TripPhone.route(route);landingOn();$('shell').hidden=true;document.title=UI.docTitle;return;}
  landingOff();$('shell').hidden=false;
  const target=route.city?pages.querySelector(`[data-page="${route.city.slug}"]`):dayPage(route.r)||before;
  if(route.r==='today')TripDaily.show();else TripDaily.hide();
  TripPhone.route(route);
  pages.querySelectorAll('.page').forEach(p=>{if(p!==target){p.hidden=true;const m=maps[p.dataset.city];if(m)m.hide();}});
  target.hidden=false;
  document.title=(route.city?route.city.name:route.r==='today'?DTN:route.r==='guides'||route.r==='follow'?TripPhone.title(route.r):UI.trip)+' · '+UI.docTitle;
  if(route.city){
    const c=route.city,mapPane=target.querySelector('.pane-map'),guidePane=target.querySelector('.pane-guide');
    mapPane.hidden=route.tab!=='map';guidePane.hidden=route.tab!=='guide';target.querySelector('.key').hidden=route.tab!=='map';
    moveTabs(target,route.tab);
    if(route.tab==='map'){
      if(!maps[c.id])maps[c.id]=new CityMap(mapPane,c,toast);
      if(from){flight=maps[c.id].flyFrom(from,()=>{flight=null;});}else maps[c.id].show();
      if(pendingFocus&&pendingFocus.city===c.id){const i=pendingFocus.i;pendingFocus=null;setTimeout(()=>maps[c.id].focusPlace(i),maps[c.id].introDone?50:1400);maps[c.id].introDone=true;}
      else maps[c.id].introDone=true;
    }else{if(maps[c.id])maps[c.id].hide();fillPhotos(guidePane);}
  }
}
function go(first){
  const route=parse(location.hash),prev=current;current=route;
  const samePage=prev&&prev.city&&route.city&&prev.city.id===route.city.id;
  if(narrow())setDrawer(false);
  if(flight){flight.cancel();flight=null;}
  // from one city to another: a short scene of the journey (transitions.js), unless the site keeps the map flight
  const hop=!first&&!reduce()&&!phone()&&prev&&prev.city&&route.city&&!samePage&&window.TripTrans&&TripTrans.kind()!=='flight';   // laptop only
  if(hop){TripTrans.run(prev.city,route.city,()=>{apply(route);window.scrollTo(0,0);});return;}
  // from one city's map to another's: fly across China instead of switching pages
  const fromMap=!first&&!reduce()&&prev&&prev.city&&prev.tab==='map'&&route.city&&route.tab==='map'&&!samePage&&window.TRIP_REGION&&maps[prev.city.id];
  if(fromMap&&fromMap.W){
    apply(route,fromMap);window.scrollTo(0,0);
    const t=pages.querySelector(`[data-page="${route.city.slug}"]`);t.classList.remove('flyin');void t.offsetWidth;t.classList.add('flyin');
    return;
  }
  const run=()=>{apply(route);if(!samePage)window.scrollTo(0,0);};
  if(first||reduce()){run();if(first&&route.r==='home'){$('landing').classList.add('intro');}return;}
  if(document.startViewTransition){document.startViewTransition(run);}
  else{run();const t=route.city?pages.querySelector(`[data-page="${route.city.slug}"]`):dayPage(route.r)||before;if(t&&route.r!=='home'){t.classList.remove('anim');void t.offsetWidth;t.classList.add('anim');}}
  // first time out of the landing on a phone: show the side bar so it's clear where everything is
  if(prev&&prev.r==='home'&&route.r!=='home'&&narrow()&&!phone()&&!sessionStorageGet('drawerShown')){sessionStorageSet('drawerShown','1');setTimeout(()=>setDrawer(true),650);}
}
function sessionStorageGet(k){try{return sessionStorage.getItem(k);}catch(e){return null;}}
function sessionStorageSet(k,v){try{sessionStorage.setItem(k,v);}catch(e){}}
$('enter').onclick=()=>{location.hash=phone()?'#today':'#'+CITIES[0].slug;};
window.addEventListener('hashchange',()=>go(false));
go(true);
if(window.TripPhotos)setTimeout(()=>TripPhotos.prefetch(CITIES),4000);

/* ---------- countdown before the trip, "today Ulysse is in…" during it ---------- */
// dates are counted in China time during the trip; ?today=2027-05-20 previews any day
const DEPART='2027-05-12',HOME='2027-06-02',STAY={hk:'2027-05-13',sz:'2027-05-19',gz:'2027-05-22',sh:'2027-05-25'};
const dnum=s=>{const[y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)/864e5;};
function dayIn(tz){const p=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());return dnum(p);}
const forced=(new URLSearchParams(location.search).get('today')||'').match(/^\d{4}-\d\d-\d\d$/);
function tripStatus(){
  const local=forced?dnum(forced[0]):dayIn(Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'),china=forced?local:dayIn('Asia/Shanghai');
  const dep=dnum(DEPART),home=dnum(HOME),total=home-dep+1;
  if(china<dep){const n=dep-local;return{text:n<=0?UI.flyOut:n===1?UI.cdTomorrow:UI.t(UI.cdDays,{n}),phase:'before',n,today:china};}
  if(china>home)return{text:UI.back,phase:'back',today:china};
  const day=UI.t(UI.dayOf,{d:china-dep+1,n:total});
  if(china===dep)return{text:UI.flyOut,day,phase:'out',today:china};
  if(china===home)return{text:UI.flyHome,day,phase:'home',today:china};
  let city=null;for(const c of CITIES)if(china>=dnum(STAY[c.id]))city=c;
  return{text:UI.t(UI.nowIn,{name:city.name}),day,city:city.id,phase:'in',today:china};
}
function showStatus(){
  const st=tripStatus();
  TripLanding.status(st);
  document.querySelectorAll('#nav a[data-city]').forEach(a=>{a.classList.toggle('now',a.dataset.city===st.city);a.title=a.dataset.city===st.city?UI.nowChip:'';});
}
showStatus();setInterval(showStatus,60e3);

/* ---------- local time and current weather in each city (Open-Meteo, no key needed) ---------- */
const TZ={hk:'Asia/Hong_Kong',sz:'Asia/Shanghai',gz:'Asia/Shanghai',sh:'Asia/Shanghai'};
function cityTime(c){
  const tz=TZ[c.id],d=new Date();
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d);
  const H=+parts.find(p=>p.type==='hour').value,M=parts.find(p=>p.type==='minute').value;
  const time=window.TRIP_LANG==='fr'?`${H} h ${M}`:`${(H%12)||12}:${M} ${H<12?'AM':'PM'}`;
  const diff=(480+d.getTimezoneOffset())/60,h=Math.abs(diff),hs=Number.isInteger(h)?String(h):String(h).replace('.',window.TRIP_LANG==='fr'?',':'.');
  const rel=diff===0?UI.same:UI.t(diff>0?UI.ahead:UI.behind,{h:hs});
  return UI.t(UI.localTime,{time,name:c.name})+' ('+rel+')';
}
function wxText(w){
  if(!w)return '';const c=w.weather_code,day=w.is_day!==0;let k,e;
  if(c===0){k='0';e=day?'☀️':'🌙';}else if(c===1){k='1';e=day?'🌤️':'🌙';}else if(c===2){k='2';e='⛅';}else if(c===3){k='3';e='☁️';}
  else if(c===45||c===48){k='fog';e='🌫️';}else if(c>=51&&c<=57){k='drizzle';e='🌧️';}else if(c===65||c===67){k='heavyrain';e='🌧️';}else if(c>=61&&c<=67){k='rain';e='🌧️';}
  else if(c>=71&&c<=77||c===85||c===86){k='snow';e='🌨️';}else if(c===82){k='heavyshowers';e='🌦️';}else if(c>=80&&c<=82){k='showers';e='🌦️';}else if(c>=95){k='storm';e='⛈️';}
  else return Math.round(w.temperature_2m)+' °C';
  return `${e} ${Math.round(w.temperature_2m)} °C, ${UI.wx[k]}`;
}
let WX={},wxAt=0;
function loadWeather(){
  if(Date.now()-wxAt<20*60e3)return;wxAt=Date.now();
  const pts=CITIES.map(c=>c.places.find(p=>p.hotel)||c.places[0]);
  const url='https://api.open-meteo.com/v1/forecast?latitude='+pts.map(p=>p.lat.toFixed(3)).join(',')+'&longitude='+pts.map(p=>p.lng.toFixed(3)).join(',')+'&current=temperature_2m,weather_code,is_day&timezone=auto';
  fetch(url).then(r=>r.ok?r.json():Promise.reject()).then(j=>{const a=Array.isArray(j)?j:[j];CITIES.forEach((c,i)=>{if(a[i]&&a[i].current)WX[c.id]=a[i].current;});showLive();}).catch(()=>{wxAt=Date.now()-15*60e3;});
}
function showLive(){
  CITIES.forEach(c=>{const p=document.querySelector(`[data-live="${c.id}"]`);if(!p)return;
    const w=wxText(WX[c.id]);p.innerHTML=`<span>🕐 ${esc(cityTime(c))}</span>${w?`<span>${esc(w)}</span>`:''}`;});
}
showLive();loadWeather();setInterval(()=>{showLive();loadWeather();},30e3);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){showLive();loadWeather();showStatus();}});

/* ---------- offline install ---------- */
if('serviceWorker' in navigator&&!window.TRIP_MOCK&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
  // a new version of the site has taken over: if this page is already that version, nothing to do; otherwise reload
  // at once when the page was only just opened or is in the background, else offer the button and reload by itself
  // the next time the person comes back to the page (nobody loses what they are reading)
  const mine=(document.querySelector('meta[name=app-version]')||{}).content||'',opened=Date.now();let asked=false;
  const reload=()=>{try{const t=+sessionStorage.getItem('sw-reload')||0;if(Date.now()-t<20000)return;sessionStorage.setItem('sw-reload',String(Date.now()));}catch(_){}location.reload();};
  function newer(v){
    if(v&&v===mine||asked)return;
    if(document.hidden||Date.now()-opened<60000){reload();return;}
    asked=true;
    const b=el(`<div class="update" role="status"><span>${esc(UI.update)}</span><button type="button">${esc(UI.updateBtn)}</button></div>`);
    b.querySelector('button').onclick=reload;document.body.appendChild(b);
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')reload();});
  }
  navigator.serviceWorker.addEventListener('message',e=>{
    if(e.data==='cached')$('sidefoot').textContent=UI.saved+' · '+UI.foot;
    else if(e.data&&e.data.t==='new-version'){if(e.ports&&e.ports[0])e.ports[0].postMessage('ok');newer(e.data.v);}});
  navigator.serviceWorker.register('sw.js').then(reg=>{
    // look for a new version right away (the browser on its own may wait a minute), whenever the app comes back
    // to the screen, and every half hour
    reg.update().catch(()=>{});
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')reg.update().catch(()=>{});});
    setInterval(()=>reg.update().catch(()=>{}),30*60e3);
  }).catch(()=>{});
  // a laptop saves the maps for offline use a few seconds after the page has loaded; a phone (no maps) drops them
  navigator.serviceWorker.ready.then(r=>{if(!r.active)return;r.active.postMessage('status');
    setTimeout(()=>{if(navigator.serviceWorker.controller||r.active)r.active.postMessage(phone()?'nomaps':'maps');},phone()?0:5000);}).catch(()=>{});
}
})();
