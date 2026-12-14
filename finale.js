/* Closing screen, shown in place of the landing once the trip is over (after 2 June 2027, China time),
   and never before: no preview switch. The phone's clock decides at once, then the web server's clock
   (the Date header) confirms, so changing the date on a phone does not open it early while online. On a laptop, China runs across the top of the
   screen, a silver compass rose after the NATO emblem sits on its edge like a seal, and the title, the four other
   flags and the buttons stand beneath. On a phone, the five flags are a stack of cards to swipe through (Macau, Hong Kong, China in front,
   France, the United States), with the compass under them pointing to the one in front; turning the compass by
   hand turns the cards. Every flag is satin cloth, waving in its light and shadow (WebGL). Starts as the opening Chinese flag is pulled off the screen. */
(function(){
  const END=Date.UTC(2027,5,2,16); // midnight at the end of 2 June 2027 in China (UTC+8)
  let skip=false;try{skip=sessionStorage.getItem('finale-skip')==='1';sessionStorage.removeItem('finale-skip');}catch(_){}
  if(skip||Date.now()<END)return;
  const root=document.getElementById('finale'),land=document.getElementById('landing');
  if(!root)return;
  root.hidden=false;if(land)land.hidden=true;document.documentElement.classList.add('finale-on');
  // the app opens its departures board as it starts; keep it closed and still behind this screen
  addEventListener('load',()=>{if(root.hidden)return;if(land)land.hidden=true;if(window.TripLanding&&TripLanding.stop)TripLanding.stop();});

  /* ---------- words, in French and English ---------- */
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TX={fr:{
    sep:'\u00a0:',done:'TERMINÉ',doneSay:'terminé',insta:'Photos sur Instagram',
    data:'Voir le voyage en chiffres',explore:'Revoir le voyage',soon:'Bientôt disponible',
    flags:'Drapeaux de Macao, de Hong Kong, de la Chine, de la France et des États-Unis'
  },en:{
    sep:':',done:'COMPLETE',doneSay:'complete',insta:'Photos on Instagram',
    data:'See the trip in numbers',explore:'Explore the trip again',soon:'Coming soon',
    flags:'Flags of Macau, Hong Kong, China, France and the United States'
  }};
  let onLang=()=>{};const q=s=>root.querySelector(s),lg=q('.lang'),startLang=window.TRIP_LANG==='en'?'en':'fr';let cur=startLang,T=TX[cur];
  function applyLang(l){cur=l;T=TX[l];root.lang=l;
    q('[data-sep]').textContent=T.sep;setWord(T.done,T.doneSay,flipReady);
    q('[data-insta]').textContent=T.insta;q('[data-data]').firstChild.textContent=T.data+' ';
    q('[data-explore]').firstChild.textContent=T.explore+' ';onLang(l);
    lg.innerHTML=['fr','en'].map(k=>`<button type="button" data-l="${k}" aria-pressed="${k===l}">${k.toUpperCase()}</button>`).join('');}
  /* the last word of the title on a little split-flap board, like the departures board:
     each tile spins through a few letters before it lands, left to right */
  const ABC='ABCDEFGHIJKLMNOPRSTUVWXYZ0123456789',bd=q('[data-done]');let flipTimer=0,flipReady=false;
  function sizeBoard(){bd.style.setProperty('--c',Math.round(parseFloat(getComputedStyle(bd.parentNode).fontSize)*.5)+'px');}
  function setWord(word,say,anim){
    clearInterval(flipTimer);bd.setAttribute('aria-label',say);
    bd.innerHTML=[...word].map(ch=>`<span class="f" data-t="${ch}"></span>`).join('');
    const cells=[...bd.children];
    cells.forEach((c,i)=>{c.start=i*2;c.n=0;c.max=2+(Math.random()*3|0);c.textContent=!reduce&&(anim||!flipReady)?' ':c.dataset.t;});   // blank tiles until the show starts
    if(!anim||reduce)return;let step=0;
    flipTimer=setInterval(()=>{step++;let busy=0;
      for(const c of cells){if(step<c.start){busy++;continue;}if(c.n>c.max)continue;busy++;c.n++;
        const v=c.n>c.max?c.dataset.t:ABC[Math.random()*ABC.length|0];
        if(c.textContent!==v){c.textContent=v;c.classList.remove('fl');void c.offsetWidth;c.classList.add('fl');}}
      if(!busy)clearInterval(flipTimer);},85);
  }
  function flipIn(){flipReady=true;setTimeout(()=>setWord(T.done,T.doneSay,true),650);}  // as the title fades in
  applyLang(cur);sizeBoard();addEventListener('resize',sizeBoard);
  // language switch: changes this screen at once and is remembered for the rest of the site
  lg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.l===cur)return;
    try{localStorage.setItem('trip-lang',b.dataset.l);}catch(_){}applyLang(b.dataset.l);});
  // the trip in numbers (numbers.js): this screen rests underneath while it is open
  q('[data-data]').addEventListener('click',()=>{
    if(!window.TripNumbers){const t=q('.fn-soon');t.textContent=T.soon;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(()=>t.hidden=true,1800);return;}
    stop();TripNumbers.open(cur,l=>{if(l!==cur)applyLang(l);start();q('[data-data]').focus({preventScroll:true});},explore);});
  // back into the full site (the departures board and the city maps)
  function explore(){
    if(cur!==startLang){try{sessionStorage.setItem('finale-skip','1');}catch(_){}location.reload();return;} // the rest of the site follows the new language
    root.hidden=true;stop();document.documentElement.classList.remove('finale-on');
    if(typeof window.landingOn==='function')landingOn();else if(land)land.hidden=false;
    window.dispatchEvent(new Event('resize'));}
  q('[data-explore]').addEventListener('click',explore);
  // a phone set to a later date: ask the web server for the real date and close this screen if the trip isn't over
  function serverCheck(){fetch('manifest.webmanifest?t='+Date.now(),{method:'HEAD',cache:'no-store'}).then(r=>{
    const d=Date.parse(r.headers.get('date')||'');if(!(d<END)||root.hidden)return;
    if(window.TripNumbers)TripNumbers.close();
    root.hidden=true;stop();document.documentElement.classList.remove('finale-on');
    if(typeof window.landingOn==='function')landingOn();else if(land)land.hidden=false;
    window.dispatchEvent(new Event('resize'));}).catch(()=>{});}
  if(document.readyState==='complete')serverCheck();else addEventListener('load',serverCheck);


  /* ---------- flag pictures, at their official proportions ---------- */
  function pic(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c;}
  function star(g,cx,cy,R,rot){g.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5,r=i%2?R*.382:R;g.lineTo(cx+Math.sin(a)*r,cy-Math.cos(a)*r);}g.closePath();g.fill();}
  const ASPECT={fr:1.5,cn:1.5,us:1.9,hk:1.5,mo:1.5};
    /* Hong Kong's bauhinia and Macau's lotus, drawn on a 60 x 40 grid (the same drawings as the site's small flags).
     edge: only their outlines, as the stitched edge of the white cloth sewn onto the flag */
  const HK_PETAL='M0 0C-5.2-4-6.4-11-1.2-14.6C2-11.4 3-5.2 0 0z',HK_LINE='M-.4-1.4Q-1.9-5.6-2-9.2',
    HK_STAR=[-1.90,-11.95,-1.60,-11.02,-0.62,-11.02,-1.41,-10.44,-1.11,-9.51,-1.90,-10.08,-2.69,-9.51,-2.39,-10.44,-3.18,-11.02,-2.20,-11.02],
    MO_STARS=[[20.00,6.50,20.70,8.64,22.95,8.64,21.13,9.97,21.82,12.11,20.00,10.78,18.18,12.11,18.87,9.97,17.05,8.64,19.30,8.64],
      [12.57,11.41,13.27,12.09,14.14,11.63,13.71,12.51,14.41,13.19,13.44,13.06,13.01,13.94,12.84,12.97,11.87,12.83,12.74,12.37],
      [15.57,9.09,16.09,9.92,17.04,9.68,16.41,10.44,16.93,11.27,16.02,10.90,15.39,11.65,15.46,10.67,14.55,10.31,15.50,10.07],
      [24.43,9.09,24.50,10.07,25.45,10.31,24.54,10.67,24.61,11.65,23.98,10.90,23.07,11.27,23.59,10.44,22.96,9.68,23.91,9.92],
      [27.43,11.41,27.26,12.37,28.13,12.83,27.16,12.97,26.99,13.94,26.56,13.06,25.59,13.19,26.29,12.51,25.86,11.63,26.73,12.09]],
    MO_LOTUS=['M20 14.6C22.7 17.6 22.7 21.6 20 24.2 17.3 21.6 17.3 17.6 20 14.6z','M19.2 24.2C15.7 23.7 13.5 21.1 13.1 17.6 16.2 18.4 18.4 20.7 19.2 24.2z','M20.8 24.2C24.3 23.7 26.5 21.1 26.9 17.6 23.8 18.4 21.6 20.7 20.8 24.2z'],
    MO_LINES=['M11.5 26.6Q20 23.4 28.5 26.6','M14.5 25.4v1.8M20 24.8v2M25.5 25.4v1.8','M12.5 28.6h15M14 30.6h12M16 32.6h8'];
  const poly=a=>{const p=new Path2D();for(let i=0;i<a.length;i+=2)i?p.lineTo(a[i],a[i+1]):p.moveTo(a[i],a[i+1]);p.closePath();return p;};
  function emblem(g,k,w,h,edge,lw){
    g.save();g.translate((w-h*1.5)/2,0);g.scale(h/40,h/40);g.lineCap='round';g.lineJoin='round';
    if(k==='hk'){g.translate(30,20.6);g.scale(.86,.86);
      for(let i=0;i<5;i++){g.save();g.rotate(i*Math.PI*2/5);const P=new Path2D(HK_PETAL);
        if(edge){g.strokeStyle=edge;g.lineWidth=lw;g.stroke(P);}
        else{g.fillStyle='#fff';g.fill(P);g.strokeStyle='#de2910';g.lineWidth=.75;g.stroke(new Path2D(HK_LINE));g.fillStyle='#de2910';g.fill(poly(HK_STAR));}
        g.restore();}}
    if(k==='mo'){g.translate(10,.4);
      for(const s of MO_STARS){if(edge){g.strokeStyle=edge;g.lineWidth=lw*.7;g.stroke(poly(s));}else{g.fillStyle='#ffde00';g.fill(poly(s));}}
      for(const d of MO_LOTUS){const P=new Path2D(d);if(edge){g.strokeStyle=edge;g.lineWidth=lw;g.stroke(P);}else{g.fillStyle='#fff';g.fill(P);}}
      if(!edge){g.strokeStyle='#fff';g.lineWidth=1.1;for(const d of MO_LINES)g.stroke(new Path2D(d));}}
    g.restore();}
  function flagPic(k,h,asp){
    const w=Math.round(h*(asp||ASPECT[k]));
    if(k==='fr')return pic(w,h,(g,w,h)=>{const b=w/3;g.fillStyle='#002654';g.fillRect(0,0,b+1,h);g.fillStyle='#fff';g.fillRect(b,0,b+1,h);g.fillStyle='#ce1126';g.fillRect(2*b,0,w-2*b,h);});
    if(k==='cn')return pic(w,h,(g,w,h)=>{const u=h/20;g.fillStyle='#de2910';g.fillRect(0,0,w,h);g.fillStyle='#ffde00';
      star(g,5*u,5*u,3*u,0);for(const[x,y]of[[10,2],[12,4],[12,7],[10,9]])star(g,x*u,y*u,u,Math.atan2(5-x,-(5-y)));});
    if(k==='hk'||k==='mo')return pic(w,h,(g,w,h)=>{g.fillStyle=k==='hk'?'#de2910':'#00785e';g.fillRect(0,0,w,h);emblem(g,k,w,h);});
    return pic(w,h,(g,w,h)=>{const s=h/13;for(let i=0;i<13;i++){g.fillStyle=i%2?'#fff':'#b22234';g.fillRect(0,Math.floor(i*s),w,Math.ceil(s)+1);}
      const cw=h*.76,ch=7*s;g.fillStyle='#3c3b6e';g.fillRect(0,0,cw,ch);g.fillStyle='#fff';
      for(let r=0;r<9;r++){const n=r%2?5:6;for(let k=0;k<n;k++)star(g,cw*((r%2?2:1)+2*k)/12,ch*(r+1)/10,h*.0308,0);}});
  }


  /* ---------- the compass rose, the same polished-silver piece as on the closing screen before, after the NATO
     emblem: four long points and four shorter ones on the diagonals, each a ridge with two bevelled faces, inside a
     round ring broken where the long points cross it. Drawn with WebGL like the flags, so it catches the same light
     whichever way it turns. On a phone its north point is red and turns to the flag in front. ---------- */
  const ORDER=['mo','hk','cn','fr','us'],ANG={mo:-64,hk:-32,cn:0,fr:32,us:64},ZH={mo:'澳門',hk:'香港',cn:'中国',fr:'法国',us:'美国'};
  const NAMES={fr:{mo:'Macao',hk:'Hong Kong',cn:'Chine',fr:'France',us:'États-Unis'},en:{mo:'Macau',hk:'Hong Kong',cn:'China',fr:'France',us:'United States'}};
  const RAD=Math.PI/180;
  // geometry for the metal, [x, y, ax, ay, k, nx, ny, nz, flat] per corner; rot in degrees, clockwise
  function metalRose(cx,cy,R,rot,red){
    const main=[],north=[];let out=main;rot*=RAD;
    const push=(X,n)=>{const l=Math.hypot(n[0],n[1],n[2]);out.push(cx+X[0]*R,cy+X[1]*R,0,0,0,n[0]/l,n[1]/l,n[2]/l,1);};
    const bend=(X,n)=>[n[0]+X[0]*.16,n[1]+X[1]*.16,n[2]];                 // the whole piece very slightly domed
    const facet=(A,B,C)=>{const u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];
      let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(n[2]<0)n=n.map(x=>-x);const l=Math.hypot(...n);n=n.map(x=>x/l);
      for(const X of[A,B,C])push(X,bend(X,n));};
    const RR=.64,RW=.032,GAP=.2;
    for(let q=0;q<4;q++){const a0=rot-Math.PI/2+q*Math.PI/2+GAP,a1=a0+Math.PI/2-2*GAP,N=40,K=6;
      for(let i=0;i<N;i++)for(let j=0;j<K;j++){
        const A=[a0+(a1-a0)*i/N,a0+(a1-a0)*(i+1)/N],Kk=[-1+2*j/K,-1+2*(j+1)/K];
        const pt=(a,k)=>[Math.cos(a)*(RR+k*RW),Math.sin(a)*(RR+k*RW)],nn=(a,k)=>[Math.cos(a)*k,Math.sin(a)*k,Math.sqrt(Math.max(0,1-k*k))+.05];
        const T=[[A[0],Kk[0]],[A[1],Kk[0]],[A[0],Kk[1]],[A[1],Kk[0]],[A[1],Kk[1]],[A[0],Kk[1]]];
        for(const[a,k]of T)push(pt(a,k),nn(a,k));}}
    const star=(L,SH,HZ,off,n0)=>{for(let q=0;q<4;q++){const a=rot+off+q*Math.PI/2,T=[Math.cos(a)*L,Math.sin(a)*L,0],O=[0,0,HZ];
      const s1=[Math.cos(a+Math.PI/4)*SH,Math.sin(a+Math.PI/4)*SH,0],s2=[Math.cos(a-Math.PI/4)*SH,Math.sin(a-Math.PI/4)*SH,0];
      out=n0&&q===0?north:main;facet(O,T,s1);facet(O,s2,T);out=main;}};
    star(.6,.13,.06,-Math.PI/4,false);      // the four shorter points, behind
    star(1,.19,.085,-Math.PI/2,red);        // the four long ones
    return{main,north};
  }
  // without WebGL: the same rose, flat-shaded on a canvas in its place
  function drawRose2D(cv,rot,red){
    const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),W=Math.round(r.width*d);if(!W)return;
    if(cv.width!==W){cv.width=cv.height=W;}
    const g=cv.getContext('2d'),R=W/2*.92;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,W);g.translate(W/2,W/2);g.rotate(rot*RAD);
    g.strokeStyle='#c9ced6';g.lineWidth=R*.064;
    for(let q=0;q<4;q++){const a0=-Math.PI/2+q*Math.PI/2+.2;g.beginPath();g.arc(0,0,R*.64,a0,a0+Math.PI/2-.4);g.stroke();}
    const point=(a,len,wd,n)=>{const ca=Math.cos(a),sa=Math.sin(a),tx=ca*len,ty=sa*len;
      const s1=[Math.cos(a+Math.PI/4)*wd,Math.sin(a+Math.PI/4)*wd],s2=[Math.cos(a-Math.PI/4)*wd,Math.sin(a-Math.PI/4)*wd];
      const lit=Math.cos(a+rot*RAD+Math.PI*.75)>0;
      g.fillStyle=n?(lit?'#ff6a52':'#c43a26'):(lit?'#f4f6f9':'#c3c8cf');g.beginPath();g.moveTo(0,0);g.lineTo(tx,ty);g.lineTo(...s1);g.fill();
      g.fillStyle=n?(lit?'#9e1f10':'#7d1408'):(lit?'#7d848e':'#5c626b');g.beginPath();g.moveTo(0,0);g.lineTo(tx,ty);g.lineTo(...s2);g.fill();};
    for(let i=0;i<4;i++)point(Math.PI/4+i*Math.PI/2,R*.6,R*.13,false);
    for(let i=0;i<4;i++)point(-Math.PI/2+i*Math.PI/2,R,R*.19,red&&i===0);
  }
  const roses=[];   // {el, red, rot}: the place on the page each rose is drawn in
  function flat(k,h){const c=flagPic(k,h);c.className='fn-flat';return c;}

  /* ---------- the stage: on a laptop, China across the top of the screen, the compass rose on its edge and the four
     other flags in a row beneath; on a phone, the five flags are a stack of cards to swipe
     through, the ones behind stepping away on a diagonal, and the compass under them points to the one in front ---------- */
  const PHONE=!!window.TRIP_PHONE,stage=q('.fn-stage'),cards=[];
  let active=2,slideW=0,cardH=0,car=null,nameEl=null,roseEl=null,needle=0,introAt=0,dragging=false;
  if(PHONE){
    stage.innerHTML=`<div class="fn-car" tabindex="0"></div><p class="fn-name"><b></b><span lang="zh"></span></p><div class="fn-rose"></div>`;
    car=q('.fn-car');nameEl=q('.fn-name');
    for(const k of ORDER){const sl=document.createElement('div');sl.className='fn-slide';
      const c=document.createElement('div');c.className='fn-card';c.dataset.k=k;c.style.aspectRatio=ASPECT[k];c.appendChild(flat(k,240));
      sl.appendChild(c);car.appendChild(sl);cards.push({el:c,k,a:1,dim:1,d:0});}
    const rose=q('.fn-rose');roseEl=rose;roses.push({el:rose,red:true,rot:0});
    for(const k of ORDER){const b=document.createElement('button');b.type='button';b.className='fn-mark';b.dataset.k=k;
      const a=(ANG[k]-90)*RAD;b.style.left=(50+Math.cos(a)*63)+'%';b.style.top=(50+Math.sin(a)*63)+'%';
      b.style.setProperty('--r',ANG[k]+'deg');const mi=flagPic(k,40);mi.className='fn-mini';b.appendChild(mi);rose.appendChild(b);}
    car.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){go(active-1);e.preventDefault();}if(e.key==='ArrowRight'){go(active+1);e.preventDefault();}});
    car.addEventListener('scroll',()=>{track();if(!running)render();},{passive:true});
    // turning the compass by hand turns the cards: drag it (or tap towards a flag) and let go on the nearest flag
    const angAt=e=>{const r=rose.getBoundingClientRect(),x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);
      return Math.max(-64,Math.min(64,Math.atan2(x,-y)/RAD));};
    let down=null;
    const follow=e=>{car.scrollLeft=(angAt(e)+64)/32*slideW;track();if(!running)render();};
    rose.addEventListener('pointerdown',e=>{if(!slideW)return;down={x:e.clientX,y:e.clientY};rose.setPointerCapture(e.pointerId);e.preventDefault();});
    rose.addEventListener('pointermove',e=>{if(!down)return;
      if(!dragging&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>5){dragging=true;car.classList.add('free');}
      if(dragging)follow(e);});
    const drop=e=>{if(!down)return;
      // a tap goes to the flag it points at; a drag settles on the nearest one
      const i=dragging?Math.round(car.scrollLeft/slideW):Math.round((angAt(e)+64)/32);
      down=null;dragging=false;car.classList.remove('free');go(i);};
    rose.addEventListener('pointerup',drop);rose.addEventListener('pointercancel',drop);
    for(const b of rose.querySelectorAll('.fn-mark'))b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){go(ORDER.indexOf(b.dataset.k));e.preventDefault();}});   // keyboard
  }else{
    const hero=document.createElement('div');hero.className='fn-card fn-hero';hero.dataset.k='cn';hero.appendChild(flat('cn',600));
    root.insertBefore(hero,q('.fn-col'));cards.push({el:hero,k:'cn',a:1,dim:1,d:0,cover:true});
    const zh=document.createElement('p');zh.className='fn-zh';zh.setAttribute('aria-hidden','true');root.insertBefore(zh,q('.fn-col'));
    const deco=document.createElement('div');deco.className='fn-rose fn-deco';root.insertBefore(deco,q('.fn-col'));roses.push({el:deco,red:false,rot:0});
    stage.innerHTML='<div class="fn-four"></div>';
    for(const k of ORDER){if(k==='cn')continue;const f=document.createElement('div');f.className='fn-f';
      const c=document.createElement('div');c.className='fn-card';c.dataset.k=k;c.style.aspectRatio=ASPECT[k];c.appendChild(flat(k,140));
      const l=document.createElement('span');l.dataset.k=k;f.append(c,l);q('.fn-four').appendChild(f);cards.push({el:c,k,a:1,dim:1,d:0});}
  }
  onLang=l=>{const N=NAMES[l];
    for(const s of root.querySelectorAll('.fn-four span'))s.textContent=N[s.dataset.k];
    const zh=q('.fn-zh');if(zh)zh.textContent='中国 · '+N.cn.toUpperCase();
    for(const m of root.querySelectorAll('.fn-mark'))m.setAttribute('aria-label',N[m.dataset.k]);
    if(car){car.setAttribute('aria-label',T.flags);setName();}};
  onLang(cur);
  function setName(){const k=ORDER[active];nameEl.firstChild.textContent=NAMES[cur][k];nameEl.lastChild.textContent=ZH[k];
    for(const m of root.querySelectorAll('.fn-mark'))m.classList.toggle('on',m.dataset.k===k);}
  // the stack: the card in front full size; the ones behind smaller and darker, stepping out evenly to the left
  // and to the right, on the same level. The rose follows the cards exactly.
  function track(){if(!car||!slideW)return;
    let x=Math.max(0,Math.min(4,car.scrollLeft/slideW));const cw=car.firstChild.offsetWidth-14;
    if(Math.abs(x-Math.round(x))<.01)x=Math.round(x);   // scroll positions land on fractions of a pixel: rest exactly on the flag
    cards.forEach((c,i)=>{const d=i-x,ad=Math.abs(d);c.d=ad;
      c.el.style.transform=`translateX(${(d*(cw*.32-slideW)).toFixed(1)}px) scale(${(1-.14*Math.min(ad,3)).toFixed(3)})`;
      c.el.style.zIndex=String(5-Math.min(4,Math.round(ad)));
      c.dim=1-.24*Math.min(ad,2);c.a=Math.max(0,Math.min(1,(2.7-ad)/.5));
      c.el.style.opacity=useGL?'':c.a;c.el.style.filter=useGL?'':`brightness(${c.dim})`;});
    needle=-64+x*32;
    const i=Math.round(x);if(i!==active){active=i;setName();}
    if(roseEl&&(!introAt||performance.now()-introAt>1600||reduce))roses[0].rot=needle;}
  function go(i){if(!car)return;i=Math.max(0,Math.min(4,i));car.scrollTo({left:i*slideW,behavior:reduce?'auto':'smooth'});}
  function sizeCards(){if(!car)return;slideW=car.firstChild.getBoundingClientRect().width;
    cardH=(car.firstChild.offsetWidth-14)/1.5;car.scrollLeft=active*slideW;track();}

  /* ---------- the cloth: each flag a satin cloth that waves in its light and shadow, the picture staying in place
     (so no star or emblem is ever cut), drawn with WebGL over the cards' places on the page, each with its shadow ---------- */
  const glc=q('#flgl');let gl=null;
  try{gl=glc.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});}catch(_){}
  let FP=null,MP=null;const texs={};
  function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
  function glInit(){
    const p=gl.createProgram();
    gl.attachShader(p,sh(gl.VERTEX_SHADER,`attribute vec2 p;uniform vec4 rect;uniform vec2 res;varying vec2 q;
void main(){q=p*rect.zw;vec2 xy=rect.xy+q;gl_Position=vec4(xy.x/res.x*2.-1.,1.-xy.y/res.y*2.,0.,1.);}`));
    gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision highp float;
uniform sampler2D tex;uniform vec4 rect;uniform vec4 uvr;uniform float t;uniform float dpr;uniform float rad;uniform float alpha;uniform float dim;uniform vec2 fade;uniform float ph;uniform float blur;
varying vec2 q;
const float PI=3.14159265;
float crease(float x,float k){float c=sin(x);return -sqrt(c*c+k);}
// height of the cloth: folds running slightly on the diagonal, carried from left to right by the wind,
// calm at the left edge, where the flag is held, and fuller towards the right
float H(vec2 q){
  float bh=rect.w;vec2 n=q/bh;float u=n.x,v=n.y;
  float w=u*1.25-v*.55+.12*sin(v*2.3+t*.6+ph);
  float e=.55+.45*smoothstep(-.4,.9,sin(u*.9-t*.5+ph*2.));
  float e2=.45+.55*smoothstep(-.3,.9,sin(u*1.7+v*1.3-t*.7+ph*3.+2.));
  float h=.7*crease(w*1.85-t*1.9+ph,.4)*e+.26*crease(w*3.5-v*.7-t*2.7+ph*1.7+1.7,.32)*e2+.07*crease(w*6.+v*1.1-t*3.4+ph*2.3+4.1,.28);
  h+=.5*sin(u*.8-t*1.15+ph)*(.6+.4*v)+.25*sin(v*3.1+u*.5-t*.9+ph);
  return h*(.35+.65*smoothstep(0.,1.6,u));
}
void main(){
  vec2 hs=rect.zw*.5;
  if(blur>0.){   // the card's soft shadow: rect is the card grown by the blur on every side
    vec2 d=abs(q-hs)-(hs-vec2(blur+rad));float sd=length(max(d,0.))+min(max(d.x,d.y),0.)-rad;
    float a=alpha*(1.-smoothstep(-blur*.5,blur,sd));gl_FragColor=vec4(0.,0.,0.,a);return;}
  vec2 d=abs(q-hs)-(hs-vec2(rad));
  float sd=length(max(d,0.))+min(max(d.x,d.y),0.)-rad,a=clamp(.5-sd,0.,1.)*alpha;
  if(fade.x>0.)a*=1.-smoothstep(1.-fade.x,1.,q.x/rect.z);
  if(fade.y>0.)a*=1.-smoothstep(1.-fade.y,1.,q.y/rect.w);
  if(a<=0.)discard;
  float e=1.5*dpr,R=rect.w*.19,h=H(q);
  vec2 g=vec2(H(q+vec2(e,0.))-h,H(q+vec2(0.,e))-h)/e*R;
  vec3 base=texture2D(tex,uvr.xy+q/rect.zw*uvr.zw).rgb;
  vec3 nrm=normalize(vec3(-g,1.)),Ld=normalize(vec3(-.5,-.62,.6)),Hv=normalize(Ld+vec3(0.,0.,1.));
  float dif=dot(nrm,Ld)-Ld.z,nh=max(dot(nrm,Hv),0.);
  float tw=sin((q.x-q.y*.9)*(2.*PI/(3.2*dpr)))*.5+.5;
  float sheen=pow(nh,6.)*.3+pow(nh,24.)*(.75+.15*tw)+pow(nh,90.)*.5;
  float lv=clamp(.54+dif*2.3+.06*h,0.,1.);
  vec3 c=base*(lv<.5?mix(.45,.96,smoothstep(0.,.5,lv)):mix(.96,1.24,smoothstep(.5,1.,lv)));   // folds shaded, never blackened
  c=mix(c,min(base*.55+.5,1.),clamp(sheen*.7,0.,.8));
  c*=(.985+.03*tw)*dim;
  gl_FragColor=vec4(c*a,a);
}`));
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
    FP={prog:p,p:gl.getAttribLocation(p,'p')};
    for(const u of['tex','rect','res','uvr','t','dpr','rad','alpha','dim','fade','ph','blur'])FP[u]=gl.getUniformLocation(p,u);
    // polished silver, as before: each pixel takes a surface normal (round across the ring, or a flat bevelled face)
    // and reflects a bright photographer's studio; 'tint' reddens the north point
    const m=gl.createProgram();
    gl.attachShader(m,sh(gl.VERTEX_SHADER,`attribute vec2 p;attribute vec2 ax;attribute float k;attribute vec3 fn;attribute float fl;uniform vec2 res;
varying vec2 vax;varying float vk;varying vec3 vfn;varying float vfl;
void main(){vax=ax;vk=k;vfn=fn;vfl=fl;gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0.,1.);}`));
    gl.attachShader(m,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 vax;varying float vk;varying vec3 vfn;varying float vfl;
uniform vec3 tint;
vec3 env(vec3 r){
  vec3 A=normalize(vec3(-.5,-.62,.6)),B=normalize(vec3(.82,-.1,.56));
  float a=max(dot(r,A),0.),b=max(dot(r,B),0.),up=-r.y,f=max(r.z,0.);
  float wall=mix(.16,.62,smoothstep(-.8,.7,up));
  float e=wall*(.75+.25*f)+.18*f*f+1.1*smoothstep(.84,.95,a)+.35*pow(a,3.)+.75*smoothstep(.9,.975,b)+.12*pow(b,4.);
  e-=.10*smoothstep(.2,-.6,r.x);
  return vec3(max(e,.03));}
float hash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  float k=clamp(vk,-.999,.999);
  vec3 n=vfl>.5?normalize(vfn):normalize(vec3(vax*k,sqrt(1.-k*k)));
  vec3 r=reflect(vec3(0.,0.,-1.),n);
  vec3 col=vec3(.88,.9,.93)*env(r)*(.84+.16*pow(1.-n.z,3.))*tint;
  col*=.975+.05*hash(floor(gl_FragCoord.xy*.5));
  col=pow(min(col,vec3(1.)),vec3(.92));
  gl_FragColor=vec4(col,1.);}`));
    gl.linkProgram(m);if(!gl.getProgramParameter(m,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(m));
    MP={prog:m,res:gl.getUniformLocation(m,'res'),tint:gl.getUniformLocation(m,'tint'),buf:gl.createBuffer()};
    for(const a of['p','ax','k','fn','fl'])MP[a]=gl.getAttribLocation(m,a);
    FP.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,FP.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,0,1,1,0,1]),gl.STATIC_DRAW);
  }
  function texFor(k,hpx){   // the flag drawn at the size it shows, in steps, so it is sharp and never shimmers
    const h=Math.min(2048,Math.max(64,Math.ceil(hpx/64)*64)),key=k+h;
    if(!texs[key]){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,flagPic(k,h));
      for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
      texs[key]=t;}
    return texs[key];}
  let FW=1,FH=1,dpr=1,simT=0,raf=0,running=false,last=0;
  function sizeGL(){dpr=Math.min(2,window.devicePixelRatio||1);const r=glc.getBoundingClientRect();
    FW=Math.max(1,Math.round(r.width*dpr));FH=Math.max(1,Math.round(r.height*dpr));glc.width=FW;glc.height=FH;}
  function render(){
    if(!useGL){for(const ro of roses){let cv=ro.el.querySelector('canvas.fn-rose2d');
        if(!cv){cv=document.createElement('canvas');cv.className='fn-rose2d';ro.el.prepend(cv);}
        drawRose2D(cv,ro.rot,ro.red);}return;}
    gl.viewport(0,0,FW,FH);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(FP.prog);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER,FP.buf);gl.enableVertexAttribArray(FP.p);gl.vertexAttribPointer(FP.p,2,gl.FLOAT,false,0,0);
    gl.uniform2f(FP.res,FW,FH);gl.uniform1f(FP.t,simT);gl.uniform1f(FP.dpr,dpr);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(FP.tex,0);
    const g=glc.getBoundingClientRect();
    // China's band first, then the roses, then the cards, the farthest first, so each card lies over the ones behind it
    const order=[...cards].sort((a,b)=>(b.cover?1:0)-(a.cover?1:0)||b.d-a.d);
    let rosesDone=false;
    order.forEach(c=>{if(!c.cover&&!rosesDone){rosesDone=true;drawRoses(g);}if(c.a<=0)return;const r=c.el.getBoundingClientRect();
      if(r.right<g.left||r.left>g.right||r.width<2)return;
      const x=(r.left-g.left)*dpr,y=(r.top-g.top)*dpr,w=r.width*dpr,h=r.height*dpr;
      const rad=c.cover?0:(parseFloat(getComputedStyle(c.el).borderTopLeftRadius)||0)*dpr*(r.width/(c.el.offsetWidth||r.width));
      if(!c.cover){const b=Math.max(6,h*.09),oy=h*.06;
        gl.uniform4f(FP.rect,x-b,y-b+oy,w+2*b,h+2*b);gl.uniform1f(FP.blur,b);gl.uniform1f(FP.rad,rad);gl.uniform1f(FP.alpha,.5*c.a);
        gl.drawArrays(gl.TRIANGLES,0,6);}
      let uvr=[0,0,1,1];
      let fy=0;
      if(c.cover){const ra=w/h,fa=ASPECT[c.k],cs=getComputedStyle(c.el),top=+cs.getPropertyValue('--top')||0;
        fy=+cs.getPropertyValue('--fade-y')||0;
        uvr=ra<fa?[0,0,ra/fa,1]:[0,top?0:(1-fa/ra)/2,1,fa/ra];}   // China fills its panel from the left (or top) edge, stars in full
      gl.bindTexture(gl.TEXTURE_2D,texFor(c.k,c.cover?Math.max(h,w/ASPECT[c.k]):h));
      gl.uniform4f(FP.rect,x,y,w,h);gl.uniform4f(FP.uvr,...uvr);gl.uniform1f(FP.blur,0);gl.uniform1f(FP.rad,rad);
      gl.uniform1f(FP.alpha,c.a);gl.uniform1f(FP.dim,c.dim);gl.uniform2f(FP.fade,0,fy);gl.uniform1f(FP.ph,ORDER.indexOf(c.k)*1.93);
      gl.drawArrays(gl.TRIANGLES,0,6);});
    if(!rosesDone)drawRoses(g);
  }
  function quadState(){gl.useProgram(FP.prog);gl.bindBuffer(gl.ARRAY_BUFFER,FP.buf);gl.enableVertexAttribArray(FP.p);gl.vertexAttribPointer(FP.p,2,gl.FLOAT,false,0,0);}
  function drawRoses(g){
    for(const ro of roses){const r=ro.el.getBoundingClientRect();if(r.width<4||r.bottom<g.top||r.top>g.bottom)continue;
      const cx=(r.left-g.left+r.width/2)*dpr,cy=(r.top-g.top+r.height/2)*dpr,R=r.width/2*.92*dpr;
      {   // a soft shadow under it
        quadState();const b=R*.22,s=R*.7;gl.uniform4f(FP.rect,cx-s-b,cy-s-b+R*.08,2*(s+b),2*(s+b));gl.uniform1f(FP.blur,b);gl.uniform1f(FP.rad,s);gl.uniform1f(FP.alpha,.45);
        gl.drawArrays(gl.TRIANGLES,0,6);}
      const{main,north}=metalRose(cx,cy,R,ro.rot,ro.red);
      gl.useProgram(MP.prog);gl.uniform2f(MP.res,FW,FH);
      gl.bindBuffer(gl.ARRAY_BUFFER,MP.buf);
      const at=(n,sz,off)=>{gl.enableVertexAttribArray(MP[n]);gl.vertexAttribPointer(MP[n],sz,gl.FLOAT,false,36,off*4);};
      for(const[arr,t]of[[main,[1,1,1]],[north,[1.12,.3,.24]]]){if(!arr.length)continue;
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);
        at('p',2,0);at('ax',2,2);at('k',1,4);at('fn',3,5);at('fl',1,8);gl.uniform3f(MP.tint,...t);gl.drawArrays(gl.TRIANGLES,0,arr.length/9);}
      for(const n of['ax','k','fn','fl'])gl.disableVertexAttribArray(MP[n]);}
    quadState();
  }
  let useGL=!!gl;
  if(useGL){try{glInit();root.classList.add('fn-cloth');}catch(e){useGL=false;console.warn('finale: WebGL off',e);}}

  /* ---------- running it ---------- */
  const ease=t=>1-Math.pow(1-t,3);
  function frame(now){
    raf=0;if(!running)return;
    const sec=Math.min(.05,(now-last)/1000);last=now;simT+=sec;track();
    // the rose swings in from the west as the screen opens and comes to rest exactly on the flag in front
    if(roseEl&&introAt){const k=(now-introAt)/1600;if(k<1)roses[0].rot=needle-150*(1-ease(Math.max(0,k)));}
    render();raf=requestAnimationFrame(frame);
  }
  function start(){if(running||root.hidden)return;last=performance.now();
    if(reduce){track();render();return;}
    running=true;raf=requestAnimationFrame(frame);}
  function stop(){running=false;if(raf)cancelAnimationFrame(raf);raf=0;}
  function resize(){sizeGL();sizeCards();render();}
  let rt=0;addEventListener('resize',()=>{if(root.hidden)return;clearTimeout(rt);rt=setTimeout(resize,120);});
  // the screen's size can also change without a resize event (a scroll bar coming or going): follow the canvas itself
  if(window.ResizeObserver)new ResizeObserver(()=>{if(!root.hidden&&Math.round(glc.getBoundingClientRect().width*dpr)!==FW)resize();}).observe(glc);
  document.addEventListener('visibilitychange',()=>{if(root.hidden||reduce)return;if(document.hidden)stop();else start();});
  if(useGL)glc.addEventListener('webglcontextlost',e=>{e.preventDefault();useGL=false;root.classList.remove('fn-cloth');track();});
  resize();if(roseEl)roses[0].rot=reduce?needle:needle-150;render();
  function begin(){root.classList.add('intro');if(roseEl&&!reduce)introAt=performance.now()+500;start();flipIn();}
  if(window.TripSplash&&TripSplash.active)TripSplash.onReveal(begin);else begin();
})();
