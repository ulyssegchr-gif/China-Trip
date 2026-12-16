/* The phone version: instead of the side bar, a floating dock at the bottom with four tabs
   (today's program, the trip, the city guides, follow); it slides away while reading down and comes back on the way up.
   Two pages of its own: the four city guides, and Instagram / WhatsApp. No maps on a phone: they stay on the laptop version.
   On a laptop none of this shows; the pages still work if someone opens their address. */
(function(){
const EN=window.TRIP_LANG==='en',esc=window.TRIP_ESC;
const phone=()=>!!window.TRIP_PHONE;
const INSTA='https://www.instagram.com/ulysse.gchr/';
const WHATSAPP='';   // the group's invite link (https://chat.whatsapp.com/...): to add
const SITE='https://ulyssegchr-gif.github.io/China-Trip/';
const T=EN?{lapT:'Even more on a computer',lapP:'On a phone, here are the essentials. On a computer, the full site: an interactive map of each city with its metro lines, and photos of every place.',lapS:'Send me the link',lapC:'Link copied!',lapOk:'Got it',lapStrip:'On a computer: city maps, metro lines and photos of every place.',lapSend:'Send the link',
  prog:'Program',trip:'The trip',guides:'Guides',follow:'Follow',
  gTitle:'Travel guides',gSub:'The four cities: what to see, what to know.',nights:'nights',open:'Open the guide',
  note:'Thank you all for being such a big part of this trip, see you soon!',guideBtn:'Guide',
  fTitle:'Follow the trip',fSub:'The photos, and every evening the day’s recap.',
  insta:'Instagram',instaS:'The photos of the trip',waT:'WhatsApp group',waS:'Every evening, the day’s recap with photos',join:'Join the group',soon:'Link coming soon',
  lang:'Language',home:'Back to the home page',back:'Guides',homeL:'Home'}
 :{lapT:'Encore plus sur ordinateur',lapP:'Sur téléphone, voici l’essentiel. Sur un ordinateur, le site complet : la carte interactive de chaque ville avec ses lignes de métro, et les photos de tous les lieux.',lapS:'M’envoyer le lien',lapC:'Lien copié !',lapOk:'Compris',lapStrip:'Sur ordinateur : les cartes des villes, les lignes de métro et les photos des lieux.',lapSend:'Envoyer le lien',
  prog:'Programme',trip:'Le voyage',guides:'Guides',follow:'Suivre',
  gTitle:'Guides de voyage',gSub:'Les quatre villes : ce qu’il faut voir et savoir.',nights:'nuits',open:'Ouvrir le guide',
  note:'Merci à tous de faire partie intégrante de ce voyage, on se revoit vite !',guideBtn:'Guide',
  fTitle:'Suivre le voyage',fSub:'Les photos, et chaque soir le récap de la journée.',
  insta:'Instagram',instaS:'Les photos du voyage',waT:'Groupe WhatsApp',waS:'Chaque soir, le récap de la journée avec les photos',join:'Rejoindre le groupe',soon:'Lien bientôt disponible',
  lang:'Langue',home:'Revenir à l’accueil',back:'Guides',homeL:'Accueil'};
const CODE={hk:'HKG',sz:'SZX',gz:'CAN',sh:'PVG',ny:'JFK'};
// the round flags: China, and the two special administrative regions Ulysse visits, Hong Kong and Macau
const FL={cn:`<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#de2910"/><g fill="#ffde00" transform="translate(20 20.5) scale(2.25) translate(-7.6 -5.5)"><polygon points="5.00,2.00 5.67,4.07 7.85,4.07 6.09,5.35 6.76,7.43 5.00,6.15 3.24,7.43 3.91,5.35 2.15,4.07 4.33,4.07"/><polygon points="9.14,2.51 9.62,1.97 9.25,1.34 9.91,1.63 10.39,1.08 10.33,1.80 11.00,2.09 10.29,2.25 10.22,2.97 9.85,2.35"/><polygon points="11.01,4.14 11.66,3.82 11.56,3.10 12.07,3.62 12.72,3.30 12.38,3.95 12.88,4.47 12.17,4.34 11.83,4.99 11.73,4.27"/><polygon points="11.04,6.73 11.76,6.70 11.96,6.00 12.21,6.68 12.94,6.66 12.37,7.10 12.62,7.79 12.01,7.38 11.44,7.83 11.64,7.13"/><polygon points="9.22,8.38 9.90,8.63 10.35,8.06 10.32,8.79 11.00,9.05 10.30,9.24 10.26,9.96 9.87,9.36 9.16,9.55 9.62,8.98"/></g></svg>`,
  hk:`<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#de2910"/><g transform="translate(20 20.4)"><g transform="rotate(0)"><path d="M0 0C-5.2-4-6.4-11-1.2-14.6C2-11.4 3-5.2 0 0z" fill="#fff"/><path d="M-.4-1.4Q-1.9-5.6-2-9.2" fill="none" stroke="#de2910" stroke-width=".75" stroke-linecap="round"/><polygon points="-1.90,-11.95 -1.60,-11.02 -0.62,-11.02 -1.41,-10.44 -1.11,-9.51 -1.90,-10.08 -2.69,-9.51 -2.39,-10.44 -3.18,-11.02 -2.20,-11.02" fill="#de2910"/></g><g transform="rotate(72)"><path d="M0 0C-5.2-4-6.4-11-1.2-14.6C2-11.4 3-5.2 0 0z" fill="#fff"/><path d="M-.4-1.4Q-1.9-5.6-2-9.2" fill="none" stroke="#de2910" stroke-width=".75" stroke-linecap="round"/><polygon points="-1.90,-11.95 -1.60,-11.02 -0.62,-11.02 -1.41,-10.44 -1.11,-9.51 -1.90,-10.08 -2.69,-9.51 -2.39,-10.44 -3.18,-11.02 -2.20,-11.02" fill="#de2910"/></g><g transform="rotate(144)"><path d="M0 0C-5.2-4-6.4-11-1.2-14.6C2-11.4 3-5.2 0 0z" fill="#fff"/><path d="M-.4-1.4Q-1.9-5.6-2-9.2" fill="none" stroke="#de2910" stroke-width=".75" stroke-linecap="round"/><polygon points="-1.90,-11.95 -1.60,-11.02 -0.62,-11.02 -1.41,-10.44 -1.11,-9.51 -1.90,-10.08 -2.69,-9.51 -2.39,-10.44 -3.18,-11.02 -2.20,-11.02" fill="#de2910"/></g><g transform="rotate(216)"><path d="M0 0C-5.2-4-6.4-11-1.2-14.6C2-11.4 3-5.2 0 0z" fill="#fff"/><path d="M-.4-1.4Q-1.9-5.6-2-9.2" fill="none" stroke="#de2910" stroke-width=".75" stroke-linecap="round"/><polygon points="-1.90,-11.95 -1.60,-11.02 -0.62,-11.02 -1.41,-10.44 -1.11,-9.51 -1.90,-10.08 -2.69,-9.51 -2.39,-10.44 -3.18,-11.02 -2.20,-11.02" fill="#de2910"/></g><g transform="rotate(288)"><path d="M0 0C-5.2-4-6.4-11-1.2-14.6C2-11.4 3-5.2 0 0z" fill="#fff"/><path d="M-.4-1.4Q-1.9-5.6-2-9.2" fill="none" stroke="#de2910" stroke-width=".75" stroke-linecap="round"/><polygon points="-1.90,-11.95 -1.60,-11.02 -0.62,-11.02 -1.41,-10.44 -1.11,-9.51 -1.90,-10.08 -2.69,-9.51 -2.39,-10.44 -3.18,-11.02 -2.20,-11.02" fill="#de2910"/></g></g></svg>`,
  mo:`<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#00785e"/><g fill="#ffde00"><polygon points="20.00,6.50 20.70,8.64 22.95,8.64 21.13,9.97 21.82,12.11 20.00,10.78 18.18,12.11 18.87,9.97 17.05,8.64 19.30,8.64"/><polygon points="12.57,11.41 13.27,12.09 14.14,11.63 13.71,12.51 14.41,13.19 13.44,13.06 13.01,13.94 12.84,12.97 11.87,12.83 12.74,12.37"/><polygon points="15.57,9.09 16.09,9.92 17.04,9.68 16.41,10.44 16.93,11.27 16.02,10.90 15.39,11.65 15.46,10.67 14.55,10.31 15.50,10.07"/><polygon points="24.43,9.09 24.50,10.07 25.45,10.31 24.54,10.67 24.61,11.65 23.98,10.90 23.07,11.27 23.59,10.44 22.96,9.68 23.91,9.92"/><polygon points="27.43,11.41 27.26,12.37 28.13,12.83 27.16,12.97 26.99,13.94 26.56,13.06 25.59,13.19 26.29,12.51 25.86,11.63 26.73,12.09"/></g><g fill="#fff"><path d="M20 14.6C22.7 17.6 22.7 21.6 20 24.2 17.3 21.6 17.3 17.6 20 14.6z"/><path d="M19.2 24.2C15.7 23.7 13.5 21.1 13.1 17.6 16.2 18.4 18.4 20.7 19.2 24.2z"/><path d="M20.8 24.2C24.3 23.7 26.5 21.1 26.9 17.6 23.8 18.4 21.6 20.7 20.8 24.2z"/></g><g fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round"><path d="M11.5 26.6Q20 23.4 28.5 26.6"/><path d="M14.5 25.4v1.8M20 24.8v2M25.5 25.4v1.8"/><path d="M12.5 28.6h15M14 30.6h12M16 32.6h8"/></g></svg>`};
// the same three flags as rectangles (3:2), for the laptop's side bar; China drawn to its official construction
const FLR={cn:`<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#de2910"/><g fill="#ffde00"><polygon points="5.000,2.000 5.674,4.073 7.853,4.073 6.090,5.354 6.763,7.427 5.000,6.146 3.237,7.427 3.910,5.354 2.147,4.073 4.326,4.073"/><polygon points="9.143,2.514 9.620,1.966 9.246,1.343 9.914,1.628 10.391,1.080 10.328,1.803 10.996,2.088 10.288,2.251 10.224,2.975 9.851,2.352"/><polygon points="11.010,4.141 11.662,3.821 11.560,3.102 12.065,3.624 12.718,3.304 12.378,3.946 12.884,4.467 12.168,4.343 11.829,4.985 11.726,4.266"/><polygon points="11.038,6.725 11.765,6.699 11.964,6.001 12.213,6.683 12.939,6.657 12.367,7.105 12.616,7.787 12.014,7.382 11.442,7.830 11.641,7.131"/><polygon points="9.219,8.375 9.899,8.632 10.353,8.064 10.319,8.790 10.999,9.046 10.298,9.239 10.265,9.964 9.865,9.357 9.165,9.550 9.618,8.982"/></g></svg>`,
  hk:`<svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#de2910"/><g transform="translate(30 20.6) scale(.86)"><g transform="rotate(0)"><path d="M0 0C-5.2-4-6.4-11-1.2-14.6C2-11.4 3-5.2 0 0z" fill="#fff"/><path d="M-.4-1.4Q-1.9-5.6-2-9.2" fill="none" stroke="#de2910" stroke-width=".75" stroke-linecap="round"/><polygon points="-1.90,-11.95 -1.60,-11.02 -0.62,-11.02 -1.41,-10.44 -1.11,-9.51 -1.90,-10.08 -2.69,-9.51 -2.39,-10.44 -3.18,-11.02 -2.20,-11.02" fill="#de2910"/></g><g transform="rotate(72)"><path d="M0 0C-5.2-4-6.4-11-1.2-14.6C2-11.4 3-5.2 0 0z" fill="#fff"/><path d="M-.4-1.4Q-1.9-5.6-2-9.2" fill="none" stroke="#de2910" stroke-width=".75" stroke-linecap="round"/><polygon points="-1.90,-11.95 -1.60,-11.02 -0.62,-11.02 -1.41,-10.44 -1.11,-9.51 -1.90,-10.08 -2.69,-9.51 -2.39,-10.44 -3.18,-11.02 -2.20,-11.02" fill="#de2910"/></g><g transform="rotate(144)"><path d="M0 0C-5.2-4-6.4-11-1.2-14.6C2-11.4 3-5.2 0 0z" fill="#fff"/><path d="M-.4-1.4Q-1.9-5.6-2-9.2" fill="none" stroke="#de2910" stroke-width=".75" stroke-linecap="round"/><polygon points="-1.90,-11.95 -1.60,-11.02 -0.62,-11.02 -1.41,-10.44 -1.11,-9.51 -1.90,-10.08 -2.69,-9.51 -2.39,-10.44 -3.18,-11.02 -2.20,-11.02" fill="#de2910"/></g><g transform="rotate(216)"><path d="M0 0C-5.2-4-6.4-11-1.2-14.6C2-11.4 3-5.2 0 0z" fill="#fff"/><path d="M-.4-1.4Q-1.9-5.6-2-9.2" fill="none" stroke="#de2910" stroke-width=".75" stroke-linecap="round"/><polygon points="-1.90,-11.95 -1.60,-11.02 -0.62,-11.02 -1.41,-10.44 -1.11,-9.51 -1.90,-10.08 -2.69,-9.51 -2.39,-10.44 -3.18,-11.02 -2.20,-11.02" fill="#de2910"/></g><g transform="rotate(288)"><path d="M0 0C-5.2-4-6.4-11-1.2-14.6C2-11.4 3-5.2 0 0z" fill="#fff"/><path d="M-.4-1.4Q-1.9-5.6-2-9.2" fill="none" stroke="#de2910" stroke-width=".75" stroke-linecap="round"/><polygon points="-1.90,-11.95 -1.60,-11.02 -0.62,-11.02 -1.41,-10.44 -1.11,-9.51 -1.90,-10.08 -2.69,-9.51 -2.39,-10.44 -3.18,-11.02 -2.20,-11.02" fill="#de2910"/></g></g></svg>`,
  mo:`<svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#00785e"/><g transform="translate(10 0.4)"><g fill="#ffde00"><polygon points="20.00,6.50 20.70,8.64 22.95,8.64 21.13,9.97 21.82,12.11 20.00,10.78 18.18,12.11 18.87,9.97 17.05,8.64 19.30,8.64"/><polygon points="12.57,11.41 13.27,12.09 14.14,11.63 13.71,12.51 14.41,13.19 13.44,13.06 13.01,13.94 12.84,12.97 11.87,12.83 12.74,12.37"/><polygon points="15.57,9.09 16.09,9.92 17.04,9.68 16.41,10.44 16.93,11.27 16.02,10.90 15.39,11.65 15.46,10.67 14.55,10.31 15.50,10.07"/><polygon points="24.43,9.09 24.50,10.07 25.45,10.31 24.54,10.67 24.61,11.65 23.98,10.90 23.07,11.27 23.59,10.44 22.96,9.68 23.91,9.92"/><polygon points="27.43,11.41 27.26,12.37 28.13,12.83 27.16,12.97 26.99,13.94 26.56,13.06 25.59,13.19 26.29,12.51 25.86,11.63 26.73,12.09"/></g><g fill="#fff"><path d="M20 14.6C22.7 17.6 22.7 21.6 20 24.2 17.3 21.6 17.3 17.6 20 14.6z"/><path d="M19.2 24.2C15.7 23.7 13.5 21.1 13.1 17.6 16.2 18.4 18.4 20.7 19.2 24.2z"/><path d="M20.8 24.2C24.3 23.7 26.5 21.1 26.9 17.6 23.8 18.4 21.6 20.7 20.8 24.2z"/></g><g fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round"><path d="M11.5 26.6Q20 23.4 28.5 26.6"/><path d="M14.5 25.4v1.8M20 24.8v2M25.5 25.4v1.8"/><path d="M12.5 28.6h15M14 30.6h12M16 32.6h8"/></g></g></svg>`};
const I={ // 24px line icons
  prog:'<path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2z"/><path d="M8.5 2.8v3.4M15.5 2.8v3.4M4.5 9.5h15"/><circle cx="12" cy="14.6" r="1.6" fill="currentColor" stroke="none"/>',
  trip:'<path d="M21 15.5v-2l-8-5V3.6a1.6 1.6 0 0 0-3.2 0v4.9l-8 5v2l8-2.5v4.7L7.6 19v1.6l3.8-1 3.8 1V19l-2-1.3V13z" transform="rotate(45 12 12)"/>',
  guides:'<path d="M12 6.5C10 5 7.2 4.5 4 4.8v13.4c3.2-.3 6 .2 8 1.7 2-1.5 4.8-2 8-1.7V4.8c-3.2-.3-6 .2-8 1.7z"/><path d="M12 6.5v13.4"/>',
  follow:'<path d="M12 20.2s-7.5-4.4-7.5-10a4.3 4.3 0 0 1 7.5-2.9 4.3 4.3 0 0 1 7.5 2.9c0 5.6-7.5 10-7.5 10z"/>'};
const svg=(p,s)=>`<svg viewBox="0 0 24 24" width="${s||24}" height="${s||24}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const CAM='<path d="M9 4.5 7.6 6.5H5a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5a2 2 0 0 0-2-2h-2.6L15 4.5z"/><circle cx="12" cy="13" r="3.6"/>';
const CHAT='<path d="M20.5 11.6a8.3 8.3 0 0 1-12.2 7.3L3.5 20.5l1.6-4.6a8.3 8.3 0 1 1 15.4-4.3z"/><path d="M8.8 9.2c0 3 2.6 5.8 5.8 6.1l1.3-1.5-2-1-1 .9a4.6 4.6 0 0 1-2.4-2.4l.9-1-1-2z" fill="currentColor" stroke="none"/>';
const TABS=[['today','prog'],['the-trip','trip'],['guides','guides'],['follow','follow']];
// a flag that turns over every few seconds, from China to Hong Kong to Macau (still for those who ask for less motion);
// round on the phone's home button, rectangular in the laptop's side bar
function flags(node,rect){const F=rect?FLR:FL;node.innerHTML=`<span class="fl on">${F.cn}</span><span class="fl">${F.hk}</span><span class="fl">${F.mo}</span>`;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return node;let f=0;
  setInterval(()=>{if(document.hidden||!node.isConnected||!node.offsetParent)return;node.classList.add('turn');
    setTimeout(()=>{const fs=node.querySelectorAll('.fl');fs[f].classList.remove('on');f=(f+1)%3;fs[f].classList.add('on');node.classList.remove('turn');},260);},4200);
  return node;}
function el(h){const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild;}

let dock,cap,homeBtn,guides,follow,cities=[],skies=[],idx=-1;
function build(CITIES){
  /* ----- the dock: a floating glass bar; the lit capsule slides to the chosen tab, and follows a finger dragged along it ----- */
  dock=el(`<nav class="dock" aria-label="Pages"><span class="cap" aria-hidden="true"></span>${TABS.map(([r,k])=>`<a href="#${r}" data-r="${r}">${svg(I[k])}<span>${esc(T[k])}</span></a>`).join('')}</nav>`);
  cap=dock.querySelector('.cap');
  let drag=null;
  const at=x=>{const r=dock.getBoundingClientRect();return Math.max(0,Math.min(3,Math.floor((x-r.left)/(r.width/4))));};
  const capTo=(x,free)=>{const r=dock.getBoundingClientRect(),w=(r.width-10)/4;
    const p=free?Math.max(0,Math.min(r.width-10-w,x-r.left-5-w/2)):idx*w;cap.style.transform=`translateX(${p}px)`;};
  dock.addEventListener('pointerdown',e=>{if(e.button)return;drag={x:e.clientX,moved:false};dock.setPointerCapture(e.pointerId);});
  dock.addEventListener('click',e=>{if(e.detail)e.preventDefault();});   // pointer taps are handled on release; the keyboard still follows the links
  dock.addEventListener('pointermove',e=>{if(!drag)return;if(Math.abs(e.clientX-drag.x)>6){drag.moved=true;dock.classList.add('drag');}
    if(drag.moved){capTo(e.clientX,true);dock.querySelectorAll('a').forEach((a,i)=>a.classList.toggle('hover',i===at(e.clientX)));}});
  const end=e=>{if(!drag)return;const d=drag;drag=null;dock.classList.remove('drag');dock.querySelectorAll('a').forEach(a=>a.classList.remove('hover'));
    const i=at(e.clientX);if(location.hash!=='#'+TABS[i][0])location.hash='#'+TABS[i][0];else capTo(0);};   // a tap or the end of a drag: the tab under the finger
  dock.addEventListener('pointerup',end);dock.addEventListener('pointercancel',()=>{drag=null;dock.classList.remove('drag');capTo(0);});

  /* ----- back to the home page: a small round flag, top right, like an account button (the stars of the flag, drawn sharp) ----- */
  homeBtn=el(`<a class="phome rflag" href="#home" aria-label="${esc(T.homeL)}"></a>`);flags(homeBtn);

  /* ----- the travel guides: one box per city, with its skyline at night ----- */
  guides=el(`<section class="page pg-guides" data-page="guides" hidden><header class="phead"><div><h1>${esc(T.gTitle)}</h1><p class="sub">${esc(T.gSub)}</p></div></header>
    <div class="gd-grid">${CITIES.map(c=>`<a class="gd-card c-${c.id}" href="#${c.slug}-guide" aria-label="${esc(c.name)} · ${esc(T.open)}">
      <canvas data-city="${c.id}" aria-hidden="true"></canvas>
      <span class="gd-name">${esc(c.name)}</span>
      <span class="gd-side"><span class="gd-top"><span class="gd-code">${CODE[c.id]}</span><span class="gd-fl">${c.id==='hk'?FL.hk:FL.cn}</span></span>
      <b class="gd-zh" lang="zh">${c.zh}</b></span></a>`).join('')}</div></section>`);

  /* ----- follow: Instagram, the WhatsApp group, and the language ----- */
  follow=el(`<section class="page pg-follow" data-page="follow" hidden><header class="phead"><div><h1>${esc(T.fTitle)}</h1><p class="sub">${esc(T.fSub)}</p></div></header>
    <figure class="fw-note"><blockquote>${esc(T.note)}</blockquote><figcaption>-Lys</figcaption></figure>
    <div class="fw-list">
      <a class="fw-card fw-insta" href="${INSTA}" target="_blank" rel="noopener"><span class="fw-ic">${svg(CAM,30)}</span><span class="fw-tx"><b>${esc(T.insta)}</b><span>${esc(T.instaS)}</span></span><em>@ulysse.gchr</em></a>
      <a class="fw-card fw-wa${WHATSAPP?'':' off'}" ${WHATSAPP?`href="${WHATSAPP}" target="_blank" rel="noopener"`:'aria-disabled="true"'}><span class="fw-ic">${svg(CHAT,30)}</span><span class="fw-tx"><b>${esc(T.waT)}</b><span>${esc(T.waS)}</span></span><em>${esc(WHATSAPP?T.join:T.soon)}</em></a>
    </div>
    <div class="fw-set"><span>${esc(T.lang)}${EN?'':' · Language'}</span><div class="lang" id="lang3" role="group"></div></div>
    <a class="fw-home" href="#home">${esc(T.home)}</a></section>`);

  cities=CITIES;
  return{guides,follow};
}
// the dock slides away while reading down, and comes back as soon as the page goes up (or reaches its end)
let lastY=0;
addEventListener('scroll',()=>{if(!dock)return;const y=scrollY,end=y+innerHeight>=document.documentElement.scrollHeight-4;
  if(y>lastY+6&&y>60&&!end)dock.classList.add('away');else if(y<lastY-6||y<=60||end)dock.classList.remove('away');
  if(Math.abs(y-lastY)>6)lastY=y;},{passive:true});
/* ----- the full site is on a computer: a sheet each time the trip is opened on a phone, until the link has been sent or copied, and a line at the end of the guides ----- */
const LAPTOP='<path d="M4.5 6.5a1.5 1.5 0 0 1 1.5-1.5h12a1.5 1.5 0 0 1 1.5 1.5V15h-15z"/><path d="M2.5 18.5h19M9.5 15.5l-1 3M14.5 15.5l1 3"/>';
async function sendLink(btn){const label=btn.querySelector('span');
  const sent=()=>{try{localStorage.setItem('laptop-link','1');}catch(e){}if(sheet&&sheet.close&&btn.closest('.lap-sheet'))setTimeout(sheet.close,900);return true;};   // done: the invitation stops coming back
  try{if(navigator.share){await navigator.share({title:'CHINA Trip',url:SITE});return sent();}}catch(e){if(e&&e.name==='AbortError')return false;}
  try{await navigator.clipboard.writeText(SITE);label.textContent=T.lapC;setTimeout(()=>label.textContent=btn.dataset.l,2500);return sent();}
  catch(e){label.textContent=SITE.replace('https://','');return false;}}
const strip=()=>`<div class="lap-strip"><span class="li">${svg(LAPTOP,22)}</span><p>${esc(T.lapStrip)}</p><button type="button" data-send data-l="${esc(T.lapSend)}"><span>${esc(T.lapSend)}</span></button></div>`;
let sheet=null,sheetSeen=false;
function laptopSheet(){if(sheetSeen||!phone())return;sheetSeen=true;
  if(!window.TRIP_MOCK){try{if(localStorage.getItem('laptop-link'))return;}catch(e){}}   // once per opening, until the link has been sent
  sheet=el(`<div class="lap-sheet" role="dialog" aria-modal="true" aria-labelledby="lapT"><div class="ls-card"><span class="ls-ic">${svg(LAPTOP,34)}</span>
    <h2 id="lapT">${esc(T.lapT)}</h2><p>${esc(T.lapP)}</p><p class="ls-url">${SITE.replace('https://','')}</p>
    <button type="button" class="ls-send" data-send data-l="${esc(T.lapS)}"><span>${esc(T.lapS)}</span></button><button type="button" class="ls-ok">${esc(T.lapOk)}</button></div></div>`);
  document.body.appendChild(sheet);requestAnimationFrame(()=>sheet.classList.add('in'));
  const close=()=>{sheet.classList.remove('in');setTimeout(()=>sheet.remove(),350);};sheet.close=close;
  sheet.addEventListener('click',e=>{if(e.target===sheet||e.target.closest('.ls-ok'))close();});}
document.addEventListener('click',e=>{const b=e.target.closest('[data-send]');if(b)sendLink(b);});
function attach(){const sh=document.getElementById('shell');if(sh&&!dock.isConnected){sh.appendChild(dock);document.getElementById('main').appendChild(homeBtn);
  if(window.TRIP_LANGSWITCH)TRIP_LANGSWITCH('lang3');
  if(phone())document.querySelectorAll('[data-page="the-trip"] .timeline li.city a[href^="#"]').forEach(a=>{const h=a.getAttribute('href');if(!/-guide$/.test(h))a.setAttribute('href',h+'-guide');a.textContent=T.guideBtn;});
  // a way back to the guides from each city's page
  cities.forEach(c=>{const g=document.querySelector(`[data-page="${c.slug}"] .pane-guide`);if(g&&!g.querySelector('.lap-strip'))g.insertAdjacentHTML('beforeend',strip());});
  cities.forEach(c=>{const s=document.querySelector(`[data-page="${c.slug}"] .phead > div`);
    if(s&&!s.querySelector('.pback'))s.insertAdjacentHTML('afterbegin',`<a class="pback" href="#guides">${svg('<path d="M15 5l-7 7 7 7"/>',18)}<span>${esc(T.back)}</span></a>`);});}}

function startSkies(on){
  if(on&&!skies.length&&window.TripSky)guides.querySelectorAll('canvas[data-city]').forEach(cv=>{const s=TripSky(cv,{ground:.86,labels:false,route:false,single:true,shift:.14,still:()=>true});s.now=cv.dataset.city;skies.push(s);});
  skies.forEach(s=>on?s.start():s.stop());}

function route(r){attach();
  const city=r.city,t=r.r==='today'?0:r.r==='the-trip'?1:r.r==='guides'||city?2:r.r==='follow'?3:-1;
  idx=t;dock.querySelectorAll('a').forEach((a,i)=>{a.classList.toggle('on',i===t);if(i===t)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  cap.hidden=t<0;
  requestAnimationFrame(()=>{const w=(dock.getBoundingClientRect().width-10)/4;cap.style.transform=`translateX(${Math.max(t,0)*w}px)`;});
  document.body.classList.toggle('ph-fit',r.r==='guides');
  dock.classList.remove('away');lastY=scrollY;
  if(r.r!=='home')setTimeout(laptopSheet,1400);
  startSkies(r.r==='guides');}
function title(r){return r==='guides'?T.gTitle:T.fTitle;}
window.TripPhone={build,route,title,flags};
})();
