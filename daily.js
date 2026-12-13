/* Daily program: the trip dial (22 days around a circle, one more lit every day) beside the day's program,
   and the next stop as a boarding pass whose barcode plays the city's sneak-peek video.
   Days follow China time: day 1 opens at midnight in China on 12 May 2027 (noon the day before in New York).
   Each day's program goes in PROG below (morning, afternoon, evening; about 40 characters each at most).
   ?today=2027-05-17 in the address previews the page as on that day, like the rest of the site. */
(function(){
const EN=window.TRIP_LANG==='en',LOC=EN?'en-US':'fr-FR',esc=window.TRIP_ESC;
const DAY0=Date.UTC(2027,4,11,16),DAYMS=864e5,N=22;   // 12 May 00:00 in China, in UTC
const VIDEO='https://www.youtube.com/watch?v=gYO1uk7vIcc';
const STOPS=[[0,'air'],[1,'hk'],[7,'sz'],[10,'gz'],[13,'sh'],[21,'air']];
const cityOf=i=>{let c='air';for(const[s,k]of STOPS)if(i>=s)c=k;return c;};
const NAME={air:EN?'In the air':'En vol',hk:'Hong Kong',sz:'Shenzhen',gz:EN?'Guangzhou':'Canton',sh:'Shanghai'};
const dateOf=(i,o)=>new Date(Date.UTC(2027,4,12+i)).toLocaleDateString(LOC,Object.assign({timeZone:'UTC',day:'numeric',month:'long'},o||{}));
const T=EN?{
  title:'Daily program',sub:'Each day of the trip, what Ulysse is up to that day. A new day lights up on the dial every night at midnight, China time.',
  before:'Before the trip',come:'Come back on May 12 for day 1 of the trip!',opens:'Day 1 opens in',
  opensAt:d=>`Opens ${d}`,opensOn:'Opens on',secret:'Top secret for now',back:'Back to today',
  next:'Next stop',inDays:n=>n<=0?'today':n===1?'tomorrow':`in ${n} days`,nights:n=>`${n} nights`,
  day:'Day',days:'Days',and:'and',flights:'Flights',today:'Today',in1:'Day 1 in',dleft:'days',morning:'Morning',afternoon:'Afternoon',evening:'Evening',
  pass:'Boarding pass',from:'From',to:'To',pax:'Passenger',arrive:'Arrival',stay:'Stay',by:'By',plane:'PLANE',train:'TRAIN',
  look:(c,first)=>`Take a look at ${c}, Ulysse’s ${first?'first':'next'} stop!`,watch:'Watch the video',d:'d',h:'h',m:'min'
}:{
  title:'Programme du jour',sub:'Chaque jour du voyage, ce que fait Ulysse ce jour-là. Un nouveau jour s’allume sur le cadran chaque nuit à minuit, heure de Chine.',
  before:'Avant le départ',come:'Revenez le 12 mai pour le 1<sup>er</sup> jour du voyage !',opens:'Le jour 1 se dévoile dans',
  opensAt:d=>`S’ouvre le ${d}`,opensOn:'S’ouvre le',secret:'Top secret pour l’instant',back:'Revenir à aujourd’hui',
  next:'Prochaine étape',inDays:n=>n<=0?'aujourd’hui':n===1?'demain':`dans ${n} jours`,nights:n=>`${n} nuits`,
  day:'Jour',days:'Jours',and:'et',flights:'Vols',today:'Aujourd’hui',in1:'Jour 1 dans',dleft:'jours',morning:'Matin',afternoon:'Après-midi',evening:'Soir',
  pass:'Carte d’embarquement',from:'Départ',to:'Arrivée',pax:'Passager',arrive:'Arrivée',stay:'Séjour',by:'En',plane:'AVION',train:'TRAIN',
  look:(c,first)=>`Jetez un œil à ${c}, la ${first?'première':'prochaine'} étape d’Ulysse !`,watch:'Voir la vidéo',d:'j',h:'h',m:'min'};
// the program, one entry per day (day 1 first): [morning, afternoon, evening] in French and in English. To come in February.
const PROG=[];
const progOf=i=>{const p=PROG[i];return p?(EN?p.en:p.fr):null;};
// the next stop, from the day index k (negative before the trip): where, from where, how, when, how long
const NEXT=[{k:1,id:'hk',from:'JFK',fromN:'New York',to:'HKG',by:'air',arr:13,n:6},{k:7,id:'sz',from:'HKG',fromN:'Hong Kong',to:'SZX',by:'rail',arr:19,n:3},
  {k:10,id:'gz',from:'SZX',fromN:'Shenzhen',to:'CAN',by:'rail',arr:22,n:3},{k:13,id:'sh',from:'CAN',fromN:EN?'Guangzhou':'Canton',to:'PVG',by:'rail',arr:25,n:8},
  {k:21,id:'ny',from:'PVG',fromN:'Shanghai',to:'JFK',by:'air',arr:33,n:0}];
const nextStop=k=>NEXT.find(s=>s.k>k)||null;
// one sneak-peek video per city, shown while that city is the next stop:
// Hong Kong until arrival on 13 May, then Shenzhen while in Hong Kong, Guangzhou while in Shenzhen, Shanghai while in Guangzhou
const VIDEOS={hk:VIDEO,sz:'https://www.youtube.com/watch?v=o-eYesXYEag',gz:'https://www.youtube.com/watch?v=umS9Ql5brIA',sh:'https://www.youtube.com/watch?v=wJrGB8RbLV8'};
const NAMES={hk:'Hong Kong',sz:'Shenzhen',gz:EN?'Guangzhou':'Canton',sh:'Shanghai',ny:'New York'};
const PLANE='<path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5z" fill="currentColor" transform="rotate(90 12 12)"/>';
const TRAIN='<path d="M7 3h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zm-1 4v4h12V7zm2 7.5a1.2 1.2 0 1 0 0 .01zm8 0a1.2 1.2 0 1 0 0 .01zM7 18l-2 3h2.4l1.6-2.4h6l1.6 2.4H19l-2-3z" fill="currentColor"/>';
const PLAY='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
const LOCK='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2"/><rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor"/></svg>';

/* ---------- morning, afternoon, evening ---------- */
const ICONS={
  line:[ // drawn: the sun rising over the horizon (arrow up), high in the sky, going down (arrow down)
    `<svg viewBox="0 0 40 40" class="ic-l" style="--k:#ffb36b"><path d="M13 30a7 7 0 0 1 14 0z" class="sun"/><path d="M3.5 30h33M30.1 27.3L33.5 26.4M27.0 22.2L29.4 19.6M13.0 22.2L10.6 19.6M9.9 27.3L6.5 26.4"/><path d="M11 34.5h7M22.5 34.5h6M15 38h10" class="wv"/><path d="M20 18.5V5.5M15.8 9.7L20 5.5l4.2 4.2" class="ar"/></svg>`,
    `<svg viewBox="0 0 40 40" class="ic-l" style="--k:#ffd84a"><circle cx="20" cy="20" r="6.5" class="sun"/><path d="M30.5 20.0L34.5 20.0M27.4 12.6L29.2 10.8M20.0 9.5L20.0 5.5M12.6 12.6L10.8 10.8M9.5 20.0L5.5 20.0M12.6 27.4L10.8 29.2M20.0 30.5L20.0 34.5M27.4 27.4L29.2 29.2"/></svg>`,
    `<svg viewBox="0 0 40 40" class="ic-l" style="--k:#ff7a59"><path d="M13 30a7 7 0 0 1 14 0z" class="sun"/><path d="M3.5 30h33M30.1 27.3L33.5 26.4M27.0 22.2L29.4 19.6M13.0 22.2L10.6 19.6M9.9 27.3L6.5 26.4"/><path d="M11 34.5h7M22.5 34.5h6M15 38h10" class="wv"/><path d="M20 5.5v13M15.8 14.3L20 18.5l4.2-4.2" class="ar"/></svg>`]};
const SLOTS=()=>[T.morning,T.afternoon,T.evening];

let sel=null,ticker=0,sky=null;
const FORCED=(new URLSearchParams(location.search).get('today')||'').match(/^(\d{4})-(\d\d)-(\d\d)$/);
const clock=()=>FORCED?Date.UTC(+FORCED[1],FORCED[2]-1,+FORCED[3],-8+12):Date.now();   // ?today=: noon in China that day
const now=()=>Math.floor((clock()-DAY0)/DAYMS);   // index of today; negative before the trip
const left=()=>Math.max(0,DAY0-clock());
const dhm=ms=>{const m=Math.floor(ms/6e4);return[Math.floor(m/1440),Math.floor(m/60)%24,m%60];};
function el(h){const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild;}
// (the three lines of the day are drawn by renderCard below)

const P=el(`<section class="page daily" data-page="today" hidden><header class="phead"><div><h1>${esc(T.title)}</h1><p class="sub">${esc(T.sub)}</p></div></header>
  <div class="dz-top"><div class="dz-dial" data-dial></div><div class="db" data-card></div></div>
  <ul class="dz-leg" data-leg></ul>
  <div class="dl-passw"><aside class="dl-pass" data-pass></aside></div></section>`);
const card=P.querySelector('[data-card]'),dialEl=P.querySelector('[data-dial]'),passEl=P.querySelector('[data-pass]');
P.querySelector('[data-leg]').innerHTML=[['hk',1,6],['sz',7,9],['gz',10,12],['sh',13,20]].map(([c,a,b])=>`<li class="c-${c}"><i></i><b>${esc(NAME[c])}</b><span>${esc(T.days)} ${a+1}–${b+1}</span></li>`).join('')
  +`<li class="c-air"><i></i><b>✈ ${esc(T.flights)}</b><span>${esc(T.days)} 1 ${esc(T.and)} 22</span></li>`;

/* ---------- the day's card: the countdown before the trip, a day's program, or a day that is still closed ---------- */
const up=s=>s.toLocaleUpperCase(LOC);
const F=ch=>`<span class="f" data-ch="${esc(ch)}"></span>`;
// words are groups of tiles that wrap as a whole; one blank tile follows each word but the last
function tiles(s,cls){const ws=up(s).split(/\s+/).filter(Boolean);
  return`<span class="tl${cls?' '+cls:''}">${ws.map((w,q)=>`<span class="w">${[...w].map(F).join('')}${q<ws.length-1?F(''):''}</span>`).join('')}</span>`;}
function blank(i,j,n){let s=i*7+j*13+3;const r=()=>(s=(s*16807)%2147483647)/2147483647,ws=[];for(let q=0;q<n;q++)ws.push(3+Math.floor(r()*5));
  return`<span class="tl">${ws.map((w,q)=>`<span class="w">${F('').repeat(w+(q<n-1?1:0))}</span>`).join('')}</span>`;}
const BD=EN?{day:'Day',city:'City',status:'Status',now:'Ongoing',done:'Over',soon:'On schedule',cd:'Day 1 opens in',come:'Come back on May 12 for day 1 of the trip!'}
          :{day:'Jour',city:'Ville',status:'Statut',now:'En cours',done:'Terminé',soon:'À l’heure',cd:'Le jour 1 se dévoile dans',come:'Revenez le 12 mai pour le 1er jour du voyage !'};
const CODE={hk:'HKG',sz:'SZX',gz:'CAN',sh:'PVG'};
const shortDate=i=>up(dateOf(i,{month:'short'})).replace('.','');
/* ---------- the day, as a departures board: everything in split-flap tiles, always the same size ---------- */
function renderCard(quiet){const k=now();clearInterval(flip.t);
  const i=sel!=null?sel:Math.max(0,Math.min(k,N-1)),before=k<0&&sel==null,open=!before&&i<=k,isT=i===k,c=cityOf(i);
  const code=c==='air'?(i===0?'✈ HKG':'✈ JFK'):CODE[c];
  // the status, as on a departures board: over (red), ongoing (yellow), on schedule (green)
  const[st,stc]=open&&!isT?[BD.done,'over']:isT?[BD.now,'now']:[BD.soon,'soon'];
  const head=`<div class="db-hd"><span>${esc(BD.day)}</span><span>${esc(BD.city)}</span><span>${esc(BD.status)}</span>
    <span data-fit>${tiles(String(i+1).padStart(2,'0'),'nw')}</span><span data-fit class="db-dest ${c==='air'?'c-air':'c-'+c}">${tiles(code,'nw')}</span><span data-fit class="db-st ${stc}">${tiles(st,'nw')}</span></div>`;
  let body;
  if(before){const[d,h,m]=dhm(left());
    body=`<div class="db-pre"><div class="db-msg" data-fit>${tiles(BD.come)}</div><div class="db-cd"><b>${esc(BD.cd)}</b><span data-fit>${tiles(`${d}${T.d} ${String(h).padStart(2,'0')}${T.h} ${String(m).padStart(2,'0')}${EN?'m':'min'}`,'nw')}</span></div></div>`;}
  else{const e=open?(progOf(i)||['',EN?'Program':'Programme',EN?'coming soon':'à venir','']).slice(-3):null;
    if(e)e.unshift('');
    body=SLOTS().map((s,j)=>`<div class="db-row"><span class="ic">${ICONS.line[j]}</span><b>${esc(s)}</b><div class="db-v" data-fit>${open?tiles(e[j+1]):blank(i,j+1,j===1?2:3)}</div></div>`).join('');}
  card.className='db'+(before?' pre':'')+(open?'':' locked');
  card.innerHTML=`${head}<div class="db-body">${body}</div>`;
  fit();
  if(quiet)card.querySelectorAll('.f').forEach(f=>f.textContent=f.dataset.ch);else flip();}
// long lines get smaller tiles rather than more room, so the board never changes size
function fit(){card.querySelectorAll('[data-fit]').forEach(el=>{let c=parseFloat(getComputedStyle(el).getPropertyValue('--c'))||16;
  while((el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1)&&c>9){c--;el.style.setProperty('--c',c+'px');}});}
// every tile flips through random letters for a moment before landing on its letter (or on blank)
function flip(){const fs=[...card.querySelectorAll('.f')],AZ='ABCDEFGHIJKLMNOPQRSTUVWXYZ#?%&@';clearInterval(flip.t);
  const stop=fs.map((f,j)=>3+Math.floor(j%14*.35+Math.random()*5));let n=0;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){fs.forEach(f=>f.textContent=f.dataset.ch);return;}
  flip.t=setInterval(()=>{n++;let live=0;fs.forEach((f,j)=>{if(n>stop[j]+1)return;live++;f.textContent=n>stop[j]?f.dataset.ch:AZ[Math.random()*AZ.length|0];f.classList.remove('fl');void f.offsetWidth;f.classList.add('fl');});if(!live)clearInterval(flip.t);},125);}

/* ---------- the dial: the 22 days around a circle, the cities as coloured arcs, New York in the gap at the top ---------- */
function dial(){const k=now(),D=Math.min(dialEl.parentNode.clientWidth||360,370),cx=D/2,cy=D/2,R=D/2-24,A0=-90+16,STEP=(360-32)/(N-1);
  const ang=i=>(A0+i*STEP)*Math.PI/180,pt=(i,r)=>[cx+r*Math.cos(ang(i)),cy+r*Math.sin(ang(i))];
  let arcs='';for(let i=0;i<N-1;i++){const[x1,y1]=pt(i,R),[x2,y2]=pt(i+1,R),ci=cityOf(i+1)==='air'?cityOf(i):cityOf(i+1);
    arcs+=`<path class="c-${ci}${i+1<=k?' done':''}" d="M${x1} ${y1}A${R} ${R} 0 0 1 ${x2} ${y2}"/>`;}
  const cur=sel!=null?sel:k<0?-1:Math.min(k,N-1),[gx,gy]=pt(0,R),[hx,hy]=pt(N-1,R);
  const ctr=cur<0?`<small>${esc(T.in1)}</small><b>${dhm(left())[0]}</b><small>${esc(T.dleft)}</small>`
    :cur>k?`<small>${esc(T.opensOn)}</small><b class="dz-date">${esc(dateOf(cur,{month:'short'}).replace('.',''))}</b><small class="c-${cityOf(cur)}">${esc(T.day)} ${cur+1} · ${esc(NAME[cityOf(cur)])}</small>`
    :`<small>${cur===k?esc(T.today):esc(T.day)}</small><b>${cur+1}<i>/22</i></b><small class="c-${cityOf(cur)}">${esc(NAME[cityOf(cur)])}</small>`;
  dialEl.style.width=dialEl.style.height=D+'px';
  dialEl.innerHTML=`<svg viewBox="0 0 ${D} ${D}" aria-hidden="true"><circle cx="${cx}" cy="${cy}" r="${R-34}" class="dz-in"/>${arcs}
      <path class="dz-gap" d="M${hx} ${hy}A${R} ${R} 0 0 1 ${gx} ${gy}"/>
      ${cur>=0?`<g class="dz-hand" style="transform:rotate(${A0+cur*STEP+90}deg);transform-origin:${cx}px ${cy}px"><path d="M${cx} ${cy-R+44}l-7 12h14z"/></g>`:''}</svg>
    <span class="dz-ny" style="left:${cx}px;top:${cy-R}px">✈ NYC</span><div class="dz-c${sel!=null?' back':''}">${ctr}</div>
    ${Array.from({length:N},(_,i)=>{const[x,y]=pt(i,R),open=i<=k,isT=i===k,c=cityOf(i),s=sel===i&&!isT;
      return`<button type="button" class="st c-${c}${open?' open':' locked'}${isT?' today':''}${s?' sel':''}${!open&&(i===k+1)?' next':''}" style="left:${x}px;top:${y}px" data-i="${i}" aria-label="${esc(T.day)} ${i+1}"><b>${i+1}</b></button>`;}).join('')}`;}
P.addEventListener('click',e=>{
  if(e.target.closest('.dz-c')&&sel!=null){sel=null;renderCard();dial();return;}
  const b=e.target.closest('.st');if(!b)return;const i=+b.dataset.i;
  if(sel===i){sel=null;renderCard();dial();return;}   // tapping the chosen day again goes back to today
  if(b.classList.contains('locked')){b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');}
  sel=i===now()?null:i;renderCard();dial();
  if(innerWidth<760)card.scrollIntoView({behavior:'smooth',block:'nearest'});});

/* ---------- the next stop, as a boarding pass; its barcode is the sneak-peek video ---------- */
function bars(code){let s=0;for(const ch of code)s=s*31+ch.charCodeAt(0);const r=()=>(s=(s*16807)%2147483647)/2147483647;let x=0,g=[];
  while(x<100){const w=1+Math.floor(r()*3.2),gap=1+Math.floor(r()*2.5);g.push(`<i style="left:${x}%;width:${w*1.6}%"></i>`);x+=(w+gap)*1.6;}return g.join('');}
function pass(k){const n=nextStop(k);passEl.parentNode.hidden=!n;if(!n)return;
  if(!passEl.firstChild)passEl.innerHTML=`<div class="pp-main"><div class="pp-top"><span>${esc(T.pass)}</span><span data-pin></span></div>
    <div class="pp-body"><div class="pp-info"><div data-pr></div><div class="pp-fields" data-pf></div></div><div class="pp-sky"><canvas></canvas></div></div></div><div data-stub></div>`;
  const inN=k<0?Math.round((Date.UTC(2027,4,13)-Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate()))/DAYMS):(n.arr-12)-k;
  passEl.querySelector('[data-pin]').textContent=`${T.next} · ${T.inDays(inN)}`;
  passEl.querySelector('[data-pr]').outerHTML=`<div class="pp-route" data-pr><div><small>${esc(T.from)}</small><b>${n.from}</b><span>${esc(n.fromN)}</span></div><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${n.by==='air'?PLANE:TRAIN}</svg><div><small>${esc(T.to)}</small><b>${n.to}</b><span>${esc(NAMES[n.id])}</span></div></div>`;
  const arr=dateOf(n.arr-12,{month:EN?'short':'long'}).toUpperCase();
  passEl.querySelector('[data-pf]').innerHTML=`<div><small>${esc(T.pax)}</small><b>ULYSSE</b></div><div><small>${esc(T.arrive)}</small><b>${esc(arr)}</b></div><div><small>${esc(T.stay)}</small><b>${n.n?esc(T.nights(n.n)).toUpperCase():'—'}</b></div><div><small>${esc(T.by)}</small><b>${n.by==='air'?T.plane:T.train}</b></div>`;
  // the stub: the sneak peek sentence, the video button, and a barcode along the bottom
  const v=VIDEOS[n.id];passEl.classList.toggle('novid',!v);
  passEl.querySelector('[data-stub]').outerHTML=v?`<a class="pp-stub vid" data-stub href="${v}" target="_blank" rel="noopener"><p>${esc(T.look(NAMES[n.id],n.id==='hk'))}</p><span class="pp-btn">${PLAY}<span>${esc(T.watch)}</span></span><span class="bc" aria-hidden="true">${bars(n.to)}</span></a>`
    :`<div class="pp-stub" data-stub><small>${esc(T.to)}</small><b class="cd">${n.to}</b><span class="bc" aria-hidden="true">${bars(n.to)}</span></div>`;
  const cv=passEl.querySelector('canvas');passEl.querySelector('.pp-sky').hidden=n.id==='ny';cv._city=n.id==='ny'?'sh':n.id;if(sky)sky.now=cv._city;}

function render(){renderCard();dial();pass(now());}

function show(){sel=null;render();
  const cv=passEl.querySelector('canvas');
  if(!sky&&window.TripSky){sky=window.TripSky(cv,{ground:.84,labels:false,route:false,single:true,still:()=>false});}
  if(sky)requestAnimationFrame(()=>{dial();if(cv.clientWidth&&!P.hidden){sky.now=cv._city||'hk';sky.start();}});
  clearInterval(ticker);ticker=setInterval(()=>{if(now()<0){if(sel==null)renderCard(true);dial();}},30e3);}
function hide(){if(sky)sky.stop();clearInterval(ticker);}
addEventListener('resize',()=>{if(P.hidden)return;dial();renderCard(true);if(sky)sky.resize();});
// the next stop, for the phone version's mini-player
function next(){const k=now(),n=nextStop(k);if(!n)return null;
  const inN=k<0?Math.round((Date.UTC(2027,4,13)-Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate()))/DAYMS):(n.arr-12)-k;
  return{id:n.id,name:NAMES[n.id],code:n.to,from:n.from,by:n.by,when:T.inDays(inN),label:T.next,video:VIDEOS[n.id]||null,look:VIDEOS[n.id]?T.look(NAMES[n.id],n.id==='hk'):''};}
window.TripDaily={page:P,show,hide,next};
})();
