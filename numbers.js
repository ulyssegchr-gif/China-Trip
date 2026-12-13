/* "The trip in numbers": a little quiz opened from the closing screen's yellow button (so it only
   exists after the trip, like the closing screen). One question per screen, three big answers:
   the right one lights green with a fun fact, a wrong pick red. Score at the end.
   The figures below are SAMPLES until the trip is over: replace them and set SAMPLE to false. */
(function(){
  const root=document.getElementById('numbers');if(!root)return;
  const SAMPLE=true;
  const N=' ',NB=' '; // French thousands separator; no-break space before ! and ?
  const ICON={
   plane:'<path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5z" fill="currentColor"/>',
   steps:'<ellipse cx="8" cy="8" rx="3" ry="5" fill="currentColor"/><ellipse cx="16" cy="14" rx="3" ry="5" fill="currentColor"/><circle cx="8" cy="15.5" r="1.6" fill="currentColor"/><circle cx="16" cy="21.5" r="1.6" fill="currentColor"/>',
   people:'<circle cx="8" cy="7" r="3" fill="currentColor"/><circle cx="17" cy="8" r="2.5" fill="currentColor"/><path d="M2 20c0-4 3-7 6-7s6 3 6 7zM13 20c.3-3 2-5.6 4-5.6s4 2.6 4 5.6z" fill="currentColor"/>',
   camera:'<path d="M3 8h4l2-3h6l2 3h4v12H3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13.5" r="3.6" fill="none" stroke="currentColor" stroke-width="2"/>',
   temple:'<path d="M2 8c4 0 7-2 10-5 3 3 6 5 10 5M4 13c3 0 6-1 8-3 2 2 5 3 8 3M6 13v8M18 13v8M10 21v-5h4v5M3 21h18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
   ticket:'<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 8v8" stroke="currentColor" stroke-width="2" stroke-dasharray="2 2"/>',
   towers:'<path d="M3 21V11h4v10M10 21V3h4v18M17 21V8h4v13M2 21h20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>',
   star:'<path d="M12 2l3 6.6 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.2l1.5-7L2 9.4l7-.8z" fill="currentColor"/>',
   bowl:'<path d="M3 11h18c0 5-4 9-9 9s-9-4-9-9zM9 7c0-2 1-2 1-4M13 7c0-2 1-2 1-4M8 20h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
   tower:'<path d="M12 2v3M10 5h4l-1 5h-2zM9.5 10h5l1.5 11H8zM6 21h12" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>'
  };
  const CHECK='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#04140b" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const CROSS='<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="#1b0405" stroke-width="3.2" stroke-linecap="round"/></svg>';

  // ok = which of the three answers is right (0, 1 or 2)
  const Q=[
   {icon:'plane',ok:1,tag:{fr:'Distance',en:'Distance'},
    q:{fr:'Combien de kilomètres ai-je parcourus'+NB+'?',en:'How many miles did I travel?'},
    o:{fr:[['14'+N+'800','km'],['26'+N+'500','km'],['41'+N+'200','km']],en:[['9,200','mi'],['16,470','mi'],['25,600','mi']]},
    f:{fr:'Les deux tiers du tour de la Terre, vols et trains compris.',en:'Two-thirds of the way around the Earth, flights and trains included.'}},
   {icon:'steps',ok:2,tag:{fr:'À pied',en:'On foot'},
    q:{fr:'Combien de pas par jour, en moyenne'+NB+'?',en:'How many steps a day, on average?'},
    o:{fr:[['11'+N+'000','pas'],['15'+N+'000','pas'],['20'+N+'000','pas']],en:[['11,000','steps'],['15,000','steps'],['20,000','steps']]},
    f:{fr:'Environ 15 km par jour, soit 440'+N+'000 pas sur tout le voyage.',en:'About 9 miles a day, some 440,000 steps over the whole trip.'}},
   {icon:'people',ok:1,tag:{fr:'Les villes',en:'The cities'},
    q:{fr:'Combien d’habitants dans mes quatre villes, réunies'+NB+'?',en:'How many people live in my four cities, combined?'},
    note:{fr:'Hong Kong, Shenzhen, Guangzhou, Shanghai',en:'Hong Kong, Shenzhen, Guangzhou, Shanghai'},
    o:{fr:[['31','millions'],['69','millions'],['112','millions']],en:[['31','million'],['69','million'],['112','million']]},
    f:{fr:'À peu près autant que toute la France.',en:'About as many people as all of France.'}},
   {icon:'camera',ok:0,tag:{fr:'Photos',en:'Photos'},
    q:{fr:'Combien de photos ai-je prises'+NB+'?',en:'How many photos did I take?'},
    o:{fr:[['5'+N+'700','photos'],['2'+N+'300','photos'],['11'+N+'000','photos']],en:[['5,700','photos'],['2,300','photos'],['11,000','photos']]},
    f:{fr:'Environ 260 par jour, tous les jours. Les meilleures sont sur Instagram.',en:'About 260 a day, every day. The best ones are on Instagram.'}},
   {icon:'temple',ok:1,tag:{fr:'Temples',en:'Temples'},
    q:{fr:'Combien de temples ai-je visités'+NB+'?',en:'How many temples did I visit?'},
    o:{fr:[['4','temples'],['9','temples'],['15','temples']],en:[['4','temples'],['9','temples'],['15','temples']]},
    f:{fr:'De Man Mo à Hong Kong au Bouddha de Jade à Shanghai.',en:'From Man Mo in Hong Kong to the Jade Buddha in Shanghai.'}},
   {icon:'ticket',ok:2,tag:{fr:'Activités',en:'Activities'},
    q:{fr:'Combien d’activités ai-je faites'+NB+'?',en:'How many activities did I do?'},
    o:{fr:[['58','activités'],['140','activités'],['93','activités']],en:[['58','activities'],['140','activities'],['93','activities']]},
    f:{fr:'Plus de 4 par jour, pendant 22 jours.',en:'More than 4 a day, for 22 days.'}},
   {icon:'towers',ok:1,tag:{fr:'Gratte-ciel',en:'Skyscrapers'},
    q:{fr:'Combien des 10 plus hauts gratte-ciel du monde ai-je vus de mes yeux'+NB+'?',en:'How many of the world’s 10 tallest buildings did I see in person?'},
    o:{fr:[['1','sur 10'],['3','sur 10'],['5','sur 10']],en:[['1','of 10'],['3','of 10'],['5','of 10']]},
    f:{fr:'La Shanghai Tower (n°'+NB+'3), le Ping An à Shenzhen (n°'+NB+'5) et le CTF Finance Centre à Guangzhou (n°'+NB+'8).',en:'Shanghai Tower (#3), Ping An in Shenzhen (#5) and the CTF Finance Centre in Guangzhou (#8).'}},
   {icon:'star',ok:0,place:1,tag:{fr:'Souvenirs',en:'Memories'},
    q:{fr:'Mon moment préféré du voyage'+NB+'?',en:'My favourite moment of the trip?'},
    o:{fr:[['Victoria Peak','Hong Kong'],['Le Bund de nuit','Shanghai'],['Canton Tower','Guangzhou']],en:[['Victoria Peak','Hong Kong'],['The Bund at night','Shanghai'],['Canton Tower','Guangzhou']]},
    f:{fr:'Tout Hong Kong à mes pieds'+NB+': les tours, le port, et Kowloon jusqu’aux collines.',en:'All of Hong Kong at my feet: the towers, the harbour, and Kowloon out to the hills.'}},
   {icon:'bowl',ok:1,place:1,tag:{fr:'Souvenirs',en:'Memories'},
    q:{fr:'Le meilleur repas du voyage'+NB+'?',en:'The best meal of the trip?'},
    o:{fr:[['Canard laqué','Shanghai'],['Dim sum','Guangzhou'],['Fondue chinoise','Shenzhen']],en:[['Peking duck','Shanghai'],['Dim sum','Guangzhou'],['Hot pot','Shenzhen']]},
    f:{fr:'Har gow, siu mai et char siu bao dans une maison de thé de Guangzhou.',en:'Har gow, siu mai and char siu bao in a Guangzhou teahouse.'}},
   {icon:'tower',ok:2,place:1,tag:{fr:'Souvenirs',en:'Memories'},
    q:{fr:'Le point le plus haut que j’ai atteint'+NB+'?',en:'The highest point I reached?'},
    o:{fr:[['Ping An Finance Centre','Shenzhen'],['Canton Tower','Guangzhou'],['Shanghai Tower','Shanghai']],en:[['Ping An Finance Centre','Shenzhen'],['Canton Tower','Guangzhou'],['Shanghai Tower','Shanghai']]},
    f:{fr:'Le 118e étage de la Shanghai Tower, à 546 m au-dessus de la ville.',en:'The 118th floor of Shanghai Tower, 546 m (1,791 ft) above the city.'}}
  ];
  const T={
   fr:{back:'Retour',of:'sur',hint:'Touchez une réponse',next:'Suivante',last:'Voir mon score',score:'Score',
     endTag:'Résultat',replay:'Rejouer',insta:'Découvrez les photos sur mon Instagram'+NB+'!',home:'Revoir le voyage',
     v:[[10,'Sans faute'+NB+'! Vous étiez dans ma valise'+NB+'?'],
        [8,'Impressionnant'+NB+'! Vous avez suivi le voyage de très près.'],
        [5,'Pas mal du tout'+NB+'! Vous avez bien suivi le voyage.'],
        [3,'Pas mal, mais il faudra me poser quelques questions la prochaine fois que vous me verrez'+NB+'!'],
        [0,'Il va falloir regarder les photos sur Instagram…']],
     sample:'Chiffres d’exemple',title:'Le voyage en chiffres'},
   en:{back:'Back',of:'of',hint:'Tap an answer',next:'Next',last:'See my score',score:'Score',
     endTag:'Result',replay:'Play again',insta:'Check out the pictures on my Instagram!',home:'Explore the trip again',
     v:[[10,'Perfect score! Were you in my suitcase?'],
        [8,'Impressive! You followed the trip very closely.'],
        [5,'Not bad at all! You followed the trip well.'],
        [3,'Not bad, but you’re gonna need to ask me some questions next time you see me!'],
        [0,'Time to check out the pictures on Instagram…']],
     sample:'Sample numbers',title:'The trip in numbers'}
  };

  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pick=Array(Q.length).fill(-1);
  let lang='fr',cur=0,onClose=null,onExplore=null;
  root.innerHTML=`<header class="nm-bar"><button class="nm-back" type="button" data-back></button><div class="nm-dots" aria-hidden="true"></div>
    <div class="nm-score"></div><div class="lang nm-lang" role="group" aria-label="Langue / Language"></div></header><main class="nm-deck"></main>`;
  const deck=root.querySelector('.nm-deck'),dots=root.querySelector('.nm-dots'),lg=root.querySelector('.nm-lang');

  const right=()=>pick.reduce((s,p,i)=>s+(p===Q[i].ok),0);
  const done=()=>pick.filter(p=>p>=0).length;
  const verdict=()=>done()<Q.length?'…':T[lang].v.find(([m])=>right()>=m)[1];
  function tiles(el,text,anim){
    const A='ABCDEFGHIJKLMNOPRSTUVWXYZ0123456789';
    el.innerHTML=[...text].map(()=>'<span class="f"></span>').join('');el.setAttribute('aria-label',text);
    const cells=[...el.children];
    cells.forEach((c,i)=>{c.t=text[i];c.n=0;c.max=2+(Math.random()*3|0);c.s=i*2;c.textContent=anim&&!reduce?' ':c.t;});
    if(!anim||reduce)return;let step=0;
    const id=setInterval(()=>{step++;let busy=0;
      for(const c of cells){if(step<c.s){busy++;continue;}if(c.n>c.max)continue;busy++;c.n++;
        const v=c.n>c.max?c.t:(c.t===' '?' ':A[Math.random()*A.length|0]);
        if(c.textContent!==v){c.textContent=v;c.classList.remove('fl');void c.offsetWidth;c.classList.add('fl');}}
      if(!busy)clearInterval(id);},80);
  }
  const optClass=(i,j)=>{const p=pick[i];if(p<0)return '';return j===Q[i].ok?' ok':j===p?' bad':' dim';};
  const revealHTML=i=>pick[i]<0?`<span class="nm-hint">${T[lang].hint}</span>`:
    `<button class="enter nm-next" type="button" data-next="${i}">${i===Q.length-1?T[lang].last:T[lang].next} <span aria-hidden="true">↓</span></button>`;
  function render(){
    const t=T[lang];root.lang=lang;root.setAttribute('aria-label',t.title);
    root.querySelector('[data-back]').innerHTML=`<span aria-hidden="true">←</span><span class="nm-bt"> ${t.back}</span>`;
    root.querySelector('[data-back]').setAttribute('aria-label',t.back);
    lg.innerHTML=['fr','en'].map(k=>`<button type="button" data-l="${k}" aria-pressed="${k===lang}">${k.toUpperCase()}</button>`).join('');
    const y=deck.scrollTop;
    deck.innerHTML=Q.map((q,i)=>`<section class="nm-q" data-i="${i}" aria-label="${i+1} ${t.of} ${Q.length}"><div class="nm-in">
      <div class="nm-tag"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[q.icon]}</svg>${esc(q.tag[lang])} <span>· ${i+1} ${t.of} ${Q.length}</span>${SAMPLE?`<i>${t.sample}</i>`:''}</div>
      <h2>${esc(q.q[lang]).replace(/-je\b/g,'-\u2060je')}</h2>${q.note?`<p class="nm-note">${esc(q.note[lang])}</p>`:''}
      <div class="nm-opts">${q.o[lang].map((o,j)=>`<button class="nm-opt${q.place?' place':''}${optClass(i,j)}" type="button" data-q="${i}" data-o="${j}"${pick[i]>=0?' disabled':''}>
        <span class="nm-big">${esc(o[0])}</span><span class="nm-unit">${esc(o[1])}</span>${j===q.ok?`<span class="nm-fact">${esc(q.f[lang])}</span>`:''}<span class="nm-mark">${j===q.ok?CHECK:CROSS}</span></button>`).join('')}</div>
      <div class="nm-reveal" aria-live="polite">${revealHTML(i)}</div>
    </div></section>`).join('')+`<section class="nm-q nm-end"><div class="nm-in">
      <div class="nm-tag">${t.endTag}</div><span class="nm-board" data-end role="img"></span>
      <h2 data-verdict>${esc(verdict())}</h2>
      <div class="nm-row"><button class="nm-ghost" type="button" data-replay>${t.replay}</button><button class="enter" type="button" data-home>${t.home} <span aria-hidden="true">→</span></button></div>
      <a class="fn-insta nm-insta" href="https://www.instagram.com/ulysse.gchr/" target="_blank" rel="noopener">${t.insta}</a>
    </div></section>`;
    tiles(deck.querySelector('[data-end]'),`${right()}/${Q.length}`,false);
    deck.scrollTop=y;dotsRender();
  }
  function dotsRender(){
    dots.innerHTML=Q.map((q,i)=>`<span class="nm-dot${pick[i]<0?'':pick[i]===q.ok?' ok':' bad'}${i===cur?' on':''}"></span>`).join('');
    root.querySelector('.nm-score').innerHTML=`${T[lang].score} <b>${right()}</b> / ${Q.length}`;
  }
  deck.addEventListener('scroll',()=>{const i=Math.round(deck.scrollTop/deck.clientHeight);if(i!==cur){cur=i;dotsRender();}},{passive:true});
  deck.addEventListener('click',e=>{
    const o=e.target.closest('.nm-opt');
    if(o&&!o.disabled){
      const i=+o.dataset.q;pick[i]=+o.dataset.o;
      const sec=o.closest('.nm-q');
      sec.querySelectorAll('.nm-opt').forEach((b,k)=>{b.disabled=true;b.className='nm-opt'+(Q[i].place?' place':'')+optClass(i,k);});
      const r=sec.querySelector('.nm-reveal');r.innerHTML=revealHTML(i);r.classList.remove('in');void r.offsetWidth;r.classList.add('in');
      dotsRender();
      if(done()===Q.length){deck.querySelector('[data-verdict]').textContent=verdict();tiles(deck.querySelector('[data-end]'),`${right()}/${Q.length}`,false);}
      return;
    }
    const n=e.target.closest('[data-next]');
    if(n){const s=deck.children[+n.dataset.next+1];s.scrollIntoView({behavior:reduce?'auto':'smooth'});
      if(s.classList.contains('nm-end'))setTimeout(()=>tiles(s.querySelector('[data-end]'),`${right()}/${Q.length}`,true),reduce?0:450);return;}
    if(e.target.closest('[data-replay]')){pick.fill(-1);render();deck.scrollTo({top:0,behavior:reduce?'auto':'smooth'});return;}
    if(e.target.closest('[data-home]')){close();if(onExplore)onExplore();}
  });
  lg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.l===lang)return;lang=b.dataset.l;
    try{localStorage.setItem('trip-lang',lang);}catch(_){}render();});
  root.querySelector('[data-back]').addEventListener('click',()=>close());
  addEventListener('keydown',e=>{
    if(root.hidden)return;
    if(e.key==='Escape'){close();return;}
    const k=['1','2','3'].indexOf(e.key);
    if(k>=0&&cur<Q.length){const b=deck.children[cur].querySelectorAll('.nm-opt')[k];if(b&&!b.disabled)b.click();}
  });
  function open(l,closed,explore){lang=l==='en'?'en':'fr';onClose=closed;onExplore=explore;
    root.hidden=false;render();deck.scrollTop=0;cur=0;dotsRender();
    const f=deck.querySelector('.nm-opt');if(f)f.focus({preventScroll:true});}
  function close(){if(root.hidden)return;root.hidden=true;if(onClose)onClose(lang);}
  window.TripNumbers={open,close};
})();
