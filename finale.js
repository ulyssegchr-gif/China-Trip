/* Closing screen, shown in place of the landing once the trip is over (after 2 June 2027, China time),
   and never before: no preview switch. The phone's clock decides at once, then the web server's clock
   (the Date header) confirms, so changing the date on a phone does not open it early while online. Fireworks of every colour over five flags on silver poles that rise
   from a compass rose, from left to right: Macau, Hong Kong, China in the centre (flying to the left), France
   and the United States. On a phone: no fireworks and no poles, the five flags one above the other across the screen. The flags are cloth: simulated in 3D (gravity, a gusting breeze) and lit with WebGL,
   with the fireworks' light on them. Starts as the opening Chinese flag is pulled off the screen. */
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
    sep:'\u00a0:',done:'TERMINÉ',doneSay:'terminé',insta:'Découvrez les photos sur mon Instagram !',
    data:'Voir le voyage en chiffres',explore:'Revoir le voyage',soon:'Bientôt disponible',
    flags:'Drapeaux de Macao, de Hong Kong, de la Chine, de la France et des États-Unis sur une rose des vents, sous un feu d’artifice'
  },en:{
    sep:':',done:'COMPLETE',doneSay:'complete',insta:'Check out the pictures on my Instagram!',
    data:'See the trip in numbers',explore:'Explore the trip again',soon:'Coming soon',
    flags:'Flags of Macau, Hong Kong, China, France and the United States on a compass rose, under fireworks'
  }};
  const q=s=>root.querySelector(s),lg=q('.lang'),startLang=window.TRIP_LANG==='en'?'en':'fr';let cur=startLang,T=TX[cur];
  function applyLang(l){cur=l;T=TX[l];root.lang=l;
    q('[data-sep]').textContent=T.sep;setWord(T.done,T.doneSay,flipReady);
    q('[data-insta]').textContent=T.insta;q('[data-data]').firstChild.textContent=T.data+' ';
    q('[data-explore]').firstChild.textContent=T.explore+' ';q('.fn-stage').setAttribute('aria-label',T.flags);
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

  const sky=q('#fncv'),sx=sky.getContext('2d'),glc=q('#flgl'),ov=q('#flcv'),ox=ov.getContext('2d');
  let W=0,H=0,dpr=1,FW=0,FH=0,raf=0,running=false,last=0,simT=0,acc=0;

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

  /* ---------- layout: five poles fanned out from a compass rose ---------- */
  // left to right: Macau, Hong Kong, China in the centre (tallest, flying to the left), France, the United States;
  // the further out, the lower the pole, so each flag flies clear of the one beside it
  let M=null;const PHONE=!!window.TRIP_PHONE;
  function layout(){
    const r=glc.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);
    FW=Math.max(1,Math.round(r.width*dpr));FH=Math.max(1,Math.round(r.height*dpr));
    for(const c of[glc,ov]){c.width=FW;c.height=FH;}
    if(PHONE){
      // the phone: no poles; five flags one above the other, each a band across the whole screen that never moves
      // at its edges: it waves only in its light and shadow, like the opening flag, in a wind from the left.
      // Drawn wider than usual, the flags keep their emblems to scale.
      const n=5,gap=0,bh=FH/n;   // the five flags touch
      const poles=['mo','hk','cn','fr','us'].map((k,i)=>({k,y:gap+(bh+gap)*i,h:bh}));
      M={base:{x:FW/2,y:FH},L:bh*4,fh:bh,rose:0,pw:2,poles,mode:'bands',gap,bh,asp:FW/bh};
      return;
    }
    // where each pole's top stands, in pole lengths from the compass rose (x to the right, y up): each flag flies
    // clear of its neighbours, in steps going down and out; on a tall screen the steps are closer together
    const tall=FH>FW*1.1,R=tall?.17:.21,
      X1=tall?.07:.29,Y1=tall?.72:.78,X2=tall?.13:.57,Y2=tall?.43:.44;
    // drawn from the outside in, so the centre flag is in front
    const spec=[{k:'mo',x:-X2,y:Y2,side:-1,ph:2.6},{k:'us',x:X2,y:Y2,side:1,ph:3.4},
      {k:'hk',x:-X1,y:Y1,side:-1,ph:1.1},{k:'fr',x:X1,y:Y1,side:1,ph:1.7},{k:'cn',x:0,y:1,side:-1,ph:0}];
    const hw=Math.max(...spec.map(p=>Math.abs(p.x+p.side*ASPECT[p.k]*R*.7)))+.03;   // half-width of the group, in pole lengths (a flying flag droops, so it is narrower than flat)
    const L=Math.min(FH*.74,FW*.49/hw),fh=L*R,rose=L*.18,base={x:FW/2,y:FH-rose*1.02};
    const pw=Math.max(3,L*.017);
    const poles=spec.map(p=>({k:p.k,side:p.side,ph:p.ph,a:Math.atan2(p.x,p.y),len:L*Math.hypot(p.x,p.y)}));
    for(const p of poles){p.dx=Math.sin(p.a);p.dy=-Math.cos(p.a);p.top={x:base.x+p.dx*p.len,y:base.y+p.dy*p.len};}
    M={base,L,fh,rose,pw,poles,mode:null};
  }

  /* ---------- cloth: a grid of points joined by springs, pinned along the pole ---------- */
  // units: one unit = the flag's height (about a metre), so gravity and wind are in real-world proportions
  const G=8.4,WIND=6.7,CW=1.25,CD=.95,DAMP=.994,DT=1/120,ITER=7;
  function makeCloth(p){
    const NX=p.k==='us'?50:42,NY=27,n=NX*NY,asp=ASPECT[p.k],rx=asp/(NX-1),ry=1/(NY-1);
    const P=new Float32Array(n*3),Q=new Float32Array(n*3),N=new Float32Array(n*3),pin=new Uint8Array(n);
    const c={p,NX,NY,n,asp,rx,ry,P,Q,N,pin,S:M.fh};
    const fly=norm2(p.side,.9);
    for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i,a=anchor(c,j);
      P[k*3]=a[0]+fly[0]*i*rx;P[k*3+1]=a[1]+fly[1]*i*rx;P[k*3+2]=.02*Math.sin(i*.7+j*.3);if(i===0)pin[k]=1;}
    Q.set(P);
    // springs: structural, shear, and softer bending ones two points apart (the cloth's body)
    const I=[],Rr=[],K=[];const add=(a,b,k)=>{I.push(a,b);Rr.push(dist(P,a,b));K.push(k);};
    for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*NX+i;
      if(i<NX-1)add(a,a+1,1);if(j<NY-1)add(a,a+NX,1);
      if(i<NX-1&&j<NY-1){add(a,a+NX+1,.9);add(a+1,a+NX,.9);}
      if(i<NX-2)add(a,a+2,.09);if(j<NY-2)add(a,a+2*NX,.09);}
    c.I=new Int32Array(I);c.R=new Float32Array(Rr);c.K=new Float32Array(K);
    const idx=[];for(let j=0;j<NY-1;j++)for(let i=0;i<NX-1;i++){const a=j*NX+i;idx.push(a,a+1,a+NX,a+1,a+NX+1,a+NX);}
    c.idx=new Uint16Array(idx);c.A=new Float32Array(n);
    // the picture is drawn from a finer grid, smoothly interpolated through the simulated points
    const F=M.fh>230?3:2,RX=(NX-1)*F+1,RY=(NY-1)*F+1;
    c.F=F;c.RX=RX;c.RY=RY;c.wx=crW(NX,F);c.wy=crW(NY,F);
    c.T=new Float32Array(NY*RX*4);c.U=new Float32Array(RX*RY*4);c.V=new Float32Array(RX*RY*15);
    const ridx=[];for(let j=0;j<RY-1;j++)for(let i=0;i<RX-1;i++){const a=j*RX+i;ridx.push(a,a+1,a+RX,a+1,a+RX+1,a+RX);}
    c.ridx=new Uint16Array(ridx);
    c.WG=new Float32Array(WNX*WNY*2);
    return c;
  }
  // Catmull-Rom weights to go from N simulated points to (N-1)*F+1 drawn ones
  function crW(N,F){const m=(N-1)*F+1,I=new Int32Array(m*4),W=new Float32Array(m*4);
    for(let u=0;u<m;u++){const s=u/F,i=Math.min(N-2,Math.floor(s)),t=s-i,t2=t*t,t3=t2*t;
      const w=[(-t3+2*t2-t)/2,(3*t3-5*t2+2)/2,(-3*t3+4*t2+t)/2,(t3-t2)/2];
      for(let q=0;q<4;q++){I[u*4+q]=Math.max(0,Math.min(N-1,i-1+q));W[u*4+q]=w[q];}}
    return{I,W,m};}
  // smooth random field (value noise), for a wind that never repeats
  function hsh(i,j,k){let h=(Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(k,1442695041))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))&65535)/32767.5-1;}
  function vnoise(x,y,z){const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),fx=x-xi,fy=y-yi,fz=z-zi;
    const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz),L=(a,b,t)=>a+(b-a)*t;
    return L(L(L(hsh(xi,yi,zi),hsh(xi+1,yi,zi),u),L(hsh(xi,yi+1,zi),hsh(xi+1,yi+1,zi),u),v),
             L(L(hsh(xi,yi,zi+1),hsh(xi+1,yi,zi+1),u),L(hsh(xi,yi+1,zi+1),hsh(xi+1,yi+1,zi+1),u),v),w);}
  const WNX=12,WNY=7;
  // the wind on a coarse grid over the flag: a steady push, slow gusts, and swirls carried from the pole to the free end
  function windField(c,t){const ph=c.p.ph,WG=c.WG,gust=1+.22*vnoise(t*.28+ph*5,1.3,ph);
    for(let b=0;b<WNY;b++)for(let a=0;a<WNX;a++){const x=a/(WNX-1),y=b/(WNY-1),o=(b*WNX+a)*2;
      const f=vnoise(x*2.6-y*.9-t*1.9+ph*7,y*1.5,t*.42+ph)+.3*vnoise(x*4.6-y*1.4-t*3.1,y*2.6+ph*3,t*.8)*(.3+x);
      WG[o]=gust*(1+.12*vnoise(x*1.3-t*.8,y*1.2+ph,t*.25));WG[o+1]=f*(.68+.72*x);}}
  function norm2(x,y){const l=Math.hypot(x,y);return[x/l,y/l];}
  function dist(P,a,b){return Math.hypot(P[b*3]-P[a*3],P[b*3+1]-P[a*3+1],P[b*3+2]-P[a*3+2]);}
  // where row j of the hoist sits on the pole, in cloth units
  function anchor(c,j){const p=c.p,S=c.S,off=M.pw*.8/S;return[p.top.x/S-p.dx*(off+j*c.ry),p.top.y/S-p.dy*(off+j*c.ry)];}
  function normals(c){
    const{P,N,NX,NY}=c;
    for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i,l=j*NX+Math.max(0,i-1),r=j*NX+Math.min(NX-1,i+1),u=Math.max(0,j-1)*NX+i,d=Math.min(NY-1,j+1)*NX+i;
      const ax=P[r*3]-P[l*3],ay=P[r*3+1]-P[l*3+1],az=P[r*3+2]-P[l*3+2],bx=P[d*3]-P[u*3],by=P[d*3+1]-P[u*3+1],bz=P[d*3+2]-P[u*3+2];
      let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const L=Math.hypot(nx,ny,nz)||1;N[k*3]=nx/L;N[k*3+1]=ny/L;N[k*3+2]=nz/L;}
  }
  function step(c,t){
    const{P,Q,N,NX,n,pin,I,R,K,WG}=c,p=c.p,side=p.side,dt2=DT*DT;
    normals(c);windField(c,t);
    for(let k=0;k<n;k++){if(pin[k])continue;
      const i=k%NX,j=(k/NX)|0,x=i/(NX-1),y=j/(c.NY-1),o=k*3;
      const vx=(P[o]-Q[o])/DT,vy=(P[o+1]-Q[o+1])/DT,vz=(P[o+2]-Q[o+2])/DT;
      // the wind here, read off the coarse field
      const gx=x*(WNX-1),gy=y*(WNY-1),a0=Math.min(WNX-2,gx|0),b0=Math.min(WNY-2,gy|0),u=gx-a0,v=gy-b0,o0=(b0*WNX+a0)*2,o1=o0+WNX*2;
      const g=(WG[o0]*(1-u)+WG[o0+2]*u)*(1-v)+(WG[o1]*(1-u)+WG[o1+2]*u)*v,fz=(WG[o0+1]*(1-u)+WG[o0+3]*u)*(1-v)+(WG[o1+1]*(1-u)+WG[o1+3]*u)*v;
      const wx=side*WIND*g,wy=-WIND*.06,wz=WIND*fz;
      const rx=wx-vx,ry=wy-vy,rz=wz-vz,nx=N[o],ny=N[o+1],nz=N[o+2],dn=nx*rx+ny*ry+nz*rz;
      const ax=CW*dn*nx+CD*rx,ay=CW*dn*ny+CD*ry+G,az=CW*dn*nz+CD*rz;
      const px=P[o],py=P[o+1],pz=P[o+2];
      P[o]=px+(px-Q[o])*DAMP+ax*dt2;P[o+1]=py+(py-Q[o+1])*DAMP+ay*dt2;P[o+2]=pz+(pz-Q[o+2])*DAMP+az*dt2;
      Q[o]=px;Q[o+1]=py;Q[o+2]=pz;}
    for(let it=0;it<ITER;it++){
      for(let j=0;j<c.NY;j++){const a=anchor(c,j),o=j*NX*3;P[o]=a[0];P[o+1]=a[1];P[o+2]=0;}
      for(let s=0,m=R.length;s<m;s++){const a=I[2*s],b=I[2*s+1],oa=a*3,ob=b*3;
        const dx=P[ob]-P[oa],dy=P[ob+1]-P[oa+1],dz=P[ob+2]-P[oa+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6;
        const wa=pin[a]?0:1,wb=pin[b]?0:1,ws=wa+wb;if(!ws)continue;
        const f=(d-R[s])/d*K[s]/ws;
        if(wa){P[oa]+=dx*f;P[oa+1]+=dy*f;P[oa+2]+=dz*f;}
        if(wb){P[ob]-=dx*f;P[ob+1]-=dy*f;P[ob+2]-=dz*f;}}}
  }
  let cloths=[];
  function initCloths(warm){cloths=M.mode?[]:M.poles.map(makeCloth);for(let s=0;s<warm;s++){simT+=DT;for(const c of cloths)step(c,simT);}}

  /* ---------- WebGL: lit cloth, polished silver ---------- */
  const gl=glc.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:true,depth:true});
  let CP,MP,tex={},vb,ib,mb;
  function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
  function prog(vs,fs){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
    const loc={prog:p};const na=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES),nu=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
    for(let i=0;i<na;i++){const a=gl.getActiveAttrib(p,i).name;loc[a]=gl.getAttribLocation(p,a);}
    for(let i=0;i<nu;i++){const u=gl.getActiveUniform(p,i).name;loc[u]=gl.getUniformLocation(p,u);}return loc;}
  // the phone: the five flags as satin bands, waving in their light like the opening flag (folds, sheen, twill)
  let BP=null,bandTex=null,bandKey='';
  function bandInit(){
    BP=prog(`attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`,
`precision highp float;
uniform sampler2D tex;uniform vec2 res;uniform float t;uniform float dpr;uniform float gap;uniform float bh;uniform float th;
const float PI=3.14159265;const float N=5.;
float crease(float x,float k){float c=sin(x);return -sqrt(c*c+k);}
// height of the cloth in one band: folds running slightly on the diagonal, carried from left to right by the wind,
// calm at the left edge, where the flag is held, and fuller towards the right
float H(vec2 q,float ph){
  vec2 n=q/bh;float u=n.x,v=n.y;
  float w=u*1.25-v*.55+.12*sin(v*2.3+t*.6+ph);
  float e=.55+.45*smoothstep(-.4,.9,sin(u*.9-t*.5+ph*2.));
  float e2=.45+.55*smoothstep(-.3,.9,sin(u*1.7+v*1.3-t*.7+ph*3.+2.));
  float h=.7*crease(w*1.85-t*1.9+ph,.4)*e+.26*crease(w*3.5-v*.7-t*2.7+ph*1.7+1.7,.32)*e2+.07*crease(w*6.+v*1.1-t*3.4+ph*2.3+4.1,.28);
  h+=.5*sin(u*.8-t*1.15+ph)*(.6+.4*v)+.25*sin(v*3.1+u*.5-t*.9+ph);    // the broad billow of the whole cloth
  return h*(.35+.65*smoothstep(0.,1.6,u));
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
  float y0=p.y-gap,idx=floor(y0/(bh+gap)),ly=y0-idx*(bh+gap);
  if(idx<0.||idx>N-1.||ly<0.||ly>bh)discard;
  float ph=idx*1.93;vec2 q=vec2(p.x,ly);
  float e=1.5*dpr,R=bh*.24,h=H(q,ph);
  vec2 g=vec2(H(q+vec2(e,0.),ph)-h,H(q+vec2(0.,e),ph)-h)/e*R;
  vec2 w=q+vec2((h+.8)*R*.3,(h+.8)*R*.45);                         // the folds bend the picture a little (around the flag's own centre)
  vec2 uv=clamp(w/vec2(res.x,bh),0.,1.);
  vec3 base=texture2D(tex,vec2(uv.x,clamp((idx+uv.y)/N,idx/N+th,(idx+1.)/N-th))).rgb;   // never a line of the next flag
  vec3 nrm=normalize(vec3(-g,1.)),Ld=normalize(vec3(-.5,-.62,.6)),Hv=normalize(Ld+vec3(0.,0.,1.));
  float dif=dot(nrm,Ld)-Ld.z,nh=max(dot(nrm,Hv),0.);
  float tw=sin((p.x-p.y*.9)*(2.*PI/(3.2*dpr)))*.5+.5;               // twill: fine diagonal threads
  float sheen=pow(nh,6.)*.3+pow(nh,24.)*(.75+.15*tw)+pow(nh,90.)*.5;   // a broad satin glow, a bright line on each crest, a glint
  float lv=clamp(.54+dif*2.3+.06*h,0.,1.);
  vec3 c=base*(lv<.5?mix(.3,.95,smoothstep(0.,.5,lv)):mix(.95,1.3,smoothstep(.5,1.,lv)));   // deep in the folds, bright on the crests
  c=mix(c,min(base*.55+.5,1.),clamp(sheen*.7,0.,.8));
  c*=.985+.03*tw;
  gl_FragColor=vec4(c,1.);
}`);
    BP.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,BP.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  }
  function drawBands(){
    if(!BP)bandInit();
    const W=Math.min(2048,Math.round(FW)),hb=Math.max(8,Math.round(W/M.asp)),key=W+'x'+hb;
    if(key!==bandKey){bandKey=key;
      const atlas=pic(W,hb*5,(g)=>M.poles.forEach((p,i)=>g.drawImage(flagPic(p.k,hb,M.asp),0,i*hb,W,hb)));
      if(!bandTex)bandTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,bandTex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
      for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);}
    gl.useProgram(BP.prog);gl.disable(gl.DEPTH_TEST);
    gl.bindBuffer(gl.ARRAY_BUFFER,BP.buf);gl.enableVertexAttribArray(BP.p);gl.vertexAttribPointer(BP.p,2,gl.FLOAT,false,0,0);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,bandTex);gl.uniform1i(BP.tex,0);
    gl.uniform2f(BP.res,FW,FH);gl.uniform1f(BP.t,simT);gl.uniform1f(BP.dpr,dpr);gl.uniform1f(BP.gap,M.gap);gl.uniform1f(BP.bh,M.bh);gl.uniform1f(BP.th,1/(hb*5));
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  function glInit(){
    // the flags: daylight-photo fabric under a floodlight. Lighting in linear light, then a film-like tone curve.
    // Shadows in the folds come from how the cloth curves (vao), the fabric has a soft sheen and lets light through.
    CP=prog(`attribute vec3 p;attribute vec2 uv;attribute vec3 nr;attribute float ao;attribute vec3 tu;attribute vec3 tv;uniform vec2 res;varying vec2 vu;varying vec3 vn;varying float vao;varying vec3 vtu;varying vec3 vtv;
void main(){vu=uv;vn=nr;vao=ao;vtu=tu;vtv=tv;gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,clamp(.5-p.z*.0004,0.,1.),1.);}`,
`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D tex;uniform vec3 glow;uniform float tm;uniform float ph;uniform float asp;varying vec2 vu;varying vec3 vn;varying float vao;varying vec3 vtu;varying vec3 vtv;
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
  vec3 n=normalize(vn);float sd=n.z<0.?-1.:1.;n*=sd;                   // the face we see
  // small ripples running from the pole to the free end, too fine for the simulation: they only bend the light
  float x=vu.x,y=vu.y,A=.0045*(.2+.8*x)*(.6+.4*sin(tm*.9+ph*3.+x*2.));
  float k1=6.2832*(x*4.2-tm*1.3+ph)+y*1.4+.7*sin(y*4.+tm*.6+ph),k2=6.2832*(x*7.3-tm*2.2+ph*1.7)-y*2.6;
  float su=A*(26.4*cos(k1)+.4*45.9*cos(k2)),sv=A*((1.4+2.8*cos(y*4.+tm*.6+ph))*cos(k1)-.4*2.6*cos(k2))*asp;
  n=normalize(n-sd*(su*normalize(vtu)+sv*normalize(vtv)));
  vec3 alb=pow(texture2D(tex,vu).rgb,vec3(2.2));
  float ao=vao;
  vec3 L=normalize(vec3(-.6,-.62,.5)),V=vec3(0.,0.,1.),H=normalize(L+V);
  float ndl=dot(n,L),ndh=max(dot(n,H),0.),ndv=max(n.z,.05);
  float dif=max((ndl+.12)/1.12,0.);                                      // fabric scatters a little past the terminator
  float a2=.36;float dd=ndh*ndh*(a2-1.)+1.;float ggx=a2/(3.1416*dd*dd); // soft polyester gloss
  float fr=.04+.96*pow(1.-max(dot(H,V),0.),5.);
  float spec=ggx*fr*max(ndl,0.)*.55;
  float sh=pow(1.-ndh*ndh,1.3);float sheen=sh*max(ndl,0.)*.32;           // the velvety brightening at grazing angles
  float through=max(-ndl,0.);                                            // light coming through the cloth from the lit side
  vec3 key=vec3(1.,.96,.9)*2.1;
  vec3 col=alb*key*dif*mix(.22,1.,ao)
          +key*spec*ao
          +sqrt(alb)*key*sheen*.35*ao
          +alb*key*through*.22*(.5+.5*ao)
          +alb*vec3(.03,.035,.05)*ao;                                     // the night sky (the fireworks never tint the flags)
  col=aces(col*1.05);
  gl_FragColor=vec4(pow(col,vec3(1./2.2)),1.);}`);
    // polished silver: each pixel gets a surface normal (round across a pole or the ring, or a flat bevelled face)
    // and reflects a bright photographer's studio, so it stays silver whatever the fireworks do
    MP=prog(`attribute vec2 p;attribute vec2 ax;attribute float k;attribute vec3 fn;attribute float fl;uniform vec2 res;
varying vec2 vax;varying float vk;varying vec3 vfn;varying float vfl;
void main(){vax=ax;vk=k;vfn=fn;vfl=fl;gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0.,1.);}`,
`precision mediump float;varying vec2 vax;varying float vk;varying vec3 vfn;varying float vfl;
vec3 env(vec3 r){
  vec3 A=normalize(vec3(-.5,-.62,.6)),B=normalize(vec3(.82,-.1,.56));
  float a=max(dot(r,A),0.),b=max(dot(r,B),0.),up=-r.y,f=max(r.z,0.);
  float wall=mix(.16,.62,smoothstep(-.8,.7,up));                    // floor dark, walls and ceiling light
  float e=wall*(.75+.25*f)+.18*f*f
         +1.1*smoothstep(.84,.95,a)+.35*pow(a,3.)                     // a big soft box, upper left
         +.75*smoothstep(.9,.975,b)+.12*pow(b,4.);                    // a strip light on the right
  e-=.10*smoothstep(.2,-.6,r.x);                                     // a darker side of the room, for contrast
  return vec3(max(e,.03));}
float hash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  float k=clamp(vk,-.999,.999);
  vec3 n=vfl>.5?normalize(vfn):normalize(vec3(vax*k,sqrt(1.-k*k)));
  vec3 r=reflect(vec3(0.,0.,-1.),n);
  vec3 col=vec3(.88,.9,.93)*env(r)*(.84+.16*pow(1.-n.z,3.));
  col*=.975+.05*hash(floor(gl_FragCoord.xy*.5));                   // fine polishing grain
  gl_FragColor=vec4(pow(min(col,vec3(1.)),vec3(.92)),1.);}`);
    vb=gl.createBuffer();ib=gl.createBuffer();mb=gl.createBuffer();
  }
  // the flag as made: sewn panels or stripes, double-stitched hems, a white canvas header with two brass grommets
  function flagTex(k){
    const h=512,w=Math.round(h*ASPECT[k]),f=pic(w,h,(g,w,h)=>{const u=h/100;g.drawImage(flagPic(k,h),0,0,w,h);
      const line=(x0,y0,x1,y1,col,lw,dash)=>{g.save();g.strokeStyle=col;g.lineWidth=lw;if(dash)g.setLineDash(dash);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.restore();};
      const st=[u*.9,u*.55];
      if(k==='fr')for(const x of[w/3,2*w/3]){line(x,0,x,h,'rgba(0,0,0,.22)',u*.45);line(x+u*.9,0,x+u*.9,h,'rgba(0,0,0,.18)',u*.22,st);line(x-u*.9,0,x-u*.9,h,'rgba(0,0,0,.18)',u*.22,st);}
      if(k==='us'){const s=h/13;for(let i=1;i<13;i++){const y=i*s,x0=i<7?h*.76:0;line(x0,y,w,y,'rgba(0,0,0,.16)',u*.3);}
        line(h*.76,0,h*.76,7*s,'rgba(0,0,0,.2)',u*.35);}
      if(k==='cn'){const uu=h/20;g.save();g.fillStyle='#ffde00';g.strokeStyle='rgba(120,40,0,.35)';g.lineWidth=u*.25;
        star(g,5*uu,5*uu,3*uu,0);g.stroke();for(const[x,y]of[[10,2],[12,4],[12,7],[10,9]]){star(g,x*uu,y*uu,uu,Math.atan2(5-x,-(5-y)));g.stroke();}g.restore();}
      // the bauhinia and the lotus: white cloth sewn on, its edge just visible
      if(k==='hk'||k==='mo')emblem(g,k,w,h,'rgba(60,20,10,.3)',.32);
      // hems: the fly end folded twice, top and bottom once, each with a row of stitches
      const fh=u*2.6;g.fillStyle='rgba(0,0,0,.1)';g.fillRect(w-fh,0,fh,h);g.fillRect(0,0,w,u*1.2);g.fillRect(0,h-u*1.2,w,u*1.2);
      line(w-fh*.75,0,w-fh*.75,h,'rgba(0,0,0,.28)',u*.22,st);line(w-fh*.3,0,w-fh*.3,h,'rgba(0,0,0,.22)',u*.22,st);
      line(0,u*.85,w,u*.85,'rgba(0,0,0,.22)',u*.2,st);line(0,h-u*.85,w,h-u*.85,'rgba(0,0,0,.22)',u*.2,st);
      // the header along the pole
      const hw=u*6;const hg=g.createLinearGradient(0,0,hw,0);hg.addColorStop(0,'#e9e5da');hg.addColorStop(1,'#f4f1e8');
      g.fillStyle=hg;g.fillRect(0,0,hw,h);line(hw,0,hw,h,'rgba(0,0,0,.25)',u*.35);line(hw-u*.8,0,hw-u*.8,h,'rgba(0,0,0,.25)',u*.2,st);
      for(let x=0;x<hw;x+=u*.5)line(x,0,x,h,'rgba(0,0,0,.035)',u*.18);
      for(const y of[u*5,h-u*5]){const gr=g.createRadialGradient(hw*.45-u*.4,y-u*.4,u*.2,hw*.45,y,u*1.9);
        gr.addColorStop(0,'#fff3c8');gr.addColorStop(.45,'#c9a24a');gr.addColorStop(1,'#6e5218');
        g.fillStyle=gr;g.beginPath();g.arc(hw*.45,y,u*1.75,0,7);g.fill();g.fillStyle='#2a2418';g.beginPath();g.arc(hw*.45,y,u*.85,0,7);g.fill();}
      // a faint weave, so the cloth is not a flat print
      g.globalAlpha=.05;g.fillStyle='#000';for(let y=0;y<h;y+=2)g.fillRect(0,y,w,1);
      g.globalAlpha=.035;for(let x=0;x<w;x+=2)g.fillRect(x,0,1,h);g.globalAlpha=1;});
    // into a power-of-two picture, so it can be smoothly scaled down (mipmaps)
    return pic(1024,512,(g,W,H)=>g.drawImage(f,0,0,W,H));
  }
  function texFor(k){
    if(tex[k])return tex[k];
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,flagTex(k));gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    const af=gl.getExtension('EXT_texture_filter_anisotropic');if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,4);
    return tex[k]=t;
  }
  // how much each point sits in a fold: curvature measured at two scales, towards the viewer
  function folds(c){
    const{P,N,A,NX,NY}=c,h=c.ry;
    const at=(i,j)=>Math.max(0,Math.min(NY-1,j))*NX+Math.max(0,Math.min(NX-1,i));
    for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i,o=k*3,s=N[o+2]<0?-1:1;let cv=0;
      for(const[r,w]of[[1,1],[2,.5],[4,.22]]){const q=[at(i-r,j),at(i+r,j),at(i,j-r),at(i,j+r)];let lx=0,ly=0,lz=0;
        for(const m of q){lx+=P[m*3];ly+=P[m*3+1];lz+=P[m*3+2];}
        lx=lx/4-P[o];ly=ly/4-P[o+1];lz=lz/4-P[o+2];cv+=w*(lx*N[o]+ly*N[o+1]+lz*N[o+2])*s/(r*r*h*h);}
      A[k]=cv;}
  }
  function drawCloth(c,glow){
    normals(c);folds(c);
    const{P,A,NX,NY,RX,RY,T,U,V,S,wx,wy}=c;
    // across each simulated row, then down each column
    for(let j=0;j<NY;j++)for(let u=0;u<RX;u++){let x=0,y=0,z=0,a=0;
      for(let q=0;q<4;q++){const k=j*NX+wx.I[u*4+q],w=wx.W[u*4+q];x+=P[k*3]*w;y+=P[k*3+1]*w;z+=P[k*3+2]*w;a+=A[k]*w;}
      const o=(j*RX+u)*4;T[o]=x;T[o+1]=y;T[o+2]=z;T[o+3]=a;}
    for(let v=0;v<RY;v++)for(let u=0;u<RX;u++){let x=0,y=0,z=0,a=0;
      for(let q=0;q<4;q++){const o=(wy.I[v*4+q]*RX+u)*4,w=wy.W[v*4+q];x+=T[o]*w;y+=T[o+1]*w;z+=T[o+2]*w;a+=T[o+3]*w;}
      const o=(v*RX+u)*4;U[o]=x;U[o+1]=y;U[o+2]=z;U[o+3]=a;}
    for(let v=0;v<RY;v++)for(let u=0;u<RX;u++){const k=v*RX+u,o=k*4,e=k*15;
      const l=(v*RX+Math.max(0,u-1))*4,r=(v*RX+Math.min(RX-1,u+1))*4,up=(Math.max(0,v-1)*RX+u)*4,dn=(Math.min(RY-1,v+1)*RX+u)*4;
      const ax=U[r]-U[l],ay=U[r+1]-U[l+1],az=U[r+2]-U[l+2],bx=U[dn]-U[up],by=U[dn+1]-U[up+1],bz=U[dn+2]-U[up+2];
      let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const L=Math.hypot(nx,ny,nz)||1;
      V[e]=U[o]*S;V[e+1]=U[o+1]*S;V[e+2]=U[o+2]*S;V[e+3]=u/(RX-1);V[e+4]=v/(RY-1);V[e+5]=nx/L;V[e+6]=ny/L;V[e+7]=nz/L;
      V[e+8]=Math.max(.18,Math.min(1.08,1-U[o+3]*.24));
      const la=Math.hypot(ax,ay,az)||1,lb=Math.hypot(bx,by,bz)||1;V[e+9]=ax/la;V[e+10]=ay/la;V[e+11]=az/la;V[e+12]=bx/lb;V[e+13]=by/lb;V[e+14]=bz/lb;}            // in a fold: darker; on a ridge: a touch brighter
    gl.useProgram(CP.prog);gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,V,gl.DYNAMIC_DRAW);
    const va=(n,sz,off)=>{gl.enableVertexAttribArray(CP[n]);gl.vertexAttribPointer(CP[n],sz,gl.FLOAT,false,60,off*4);};
    va('p',3,0);va('uv',2,3);va('nr',3,5);va('ao',1,8);va('tu',3,9);va('tv',3,12);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texFor(c.p.k));gl.uniform1i(CP.tex,0);
    gl.uniform2f(CP.res,FW,FH);gl.uniform3fv(CP.glow,glow);gl.uniform1f(CP.tm,simT);gl.uniform1f(CP.ph,c.p.ph);gl.uniform1f(CP.asp,c.asp);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,c.ridx,gl.DYNAMIC_DRAW);
    gl.drawElements(gl.TRIANGLES,c.ridx.length,gl.UNSIGNED_SHORT,0);
    for(const n of['uv','nr','ao','tu','tv'])gl.disableVertexAttribArray(CP[n]);
  }
  // geometry for the metal: [x, y, ax, ay, k, nx, ny, nz, flat]
  function metalPole(p){
    const{pw}=M,t=[p.dx,p.dy],nm=[-p.dy,p.dx],T=p.top,a=pw*1.05,out=[];
    const at=(s,w)=>[T.x+t[0]*s+nm[0]*w,T.y+t[1]*s+nm[1]*w];
    const V=(P,k)=>out.push(P[0],P[1],nm[0],nm[1],k,0,0,1,0);
    const tube=(s0,s1,w)=>{const A=at(s0,-w),B=at(s0,w),C=at(s1,-w),D=at(s1,w);V(A,-1);V(B,1);V(C,-1);V(B,1);V(D,1);V(C,-1);};
    tube(-p.len,-a*.2,pw/2);                                   // the pole, from the compass rose up
    tube(-a*.7,-a*.45,pw*.78);tube(-a*.45,a*.1,pw*.95);tube(a*.1,a*.22,pw*.7);   // a turned collar
    // the arrowhead: four flat facets, each tilted its own way so each catches the light differently
    const tip=at(a*3.2,0),Lp=at(a*1.0,-a*1.12),Rp=at(a*1.0,a*1.12),C=at(a*1.2,0),B=at(a*.18,0);
    const F=(P,Q,R,u,v)=>{const n=[nm[0]*u+t[0]*v,nm[1]*u+t[1]*v,1],l=Math.hypot(...n);for(const X of[P,Q,R])out.push(X[0],X[1],0,0,0,n[0]/l,n[1]/l,n[2]/l,1);};
    F(tip,Lp,C,-.42,.3);F(tip,C,Rp,.42,.3);F(Lp,B,C,-.4,-.34);F(C,B,Rp,.4,-.34);
    return out;
  }
  // compass rose: four long points and four mid-size ones on the diagonals, each a ridge with two bevelled faces,
  // inside a round silver ring broken where the long points cross it; the poles rise from the centre peak
  function metalRose(){
    const{base:c,rose:R}=M,out=[];
    const push=(X,n)=>{const l=Math.hypot(n[0],n[1],n[2]);out.push(c.x+X[0]*R,c.y+X[1]*R,0,0,0,n[0]/l,n[1]/l,n[2]/l,1);};
    const bend=(X,n)=>[n[0]+X[0]*.16,n[1]+X[1]*.16,n[2]];                 // the whole piece very slightly domed
    const facet=(A,B,C)=>{const u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];
      let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(n[2]<0)n=n.map(x=>-x);const l=Math.hypot(...n);n=n.map(x=>x/l);
      for(const X of[A,B,C])push(X,bend(X,n));};
    const RR=.64,RW=.032,GAP=.2;
    for(let q=0;q<4;q++){const a0=-Math.PI/2+q*Math.PI/2+GAP,a1=a0+Math.PI/2-2*GAP,N=40,K=6;
      for(let i=0;i<N;i++)for(let j=0;j<K;j++){
        const A=[a0+(a1-a0)*i/N,a0+(a1-a0)*(i+1)/N],Kk=[-1+2*j/K,-1+2*(j+1)/K];
        const pt=(a,k)=>[Math.cos(a)*(RR+k*RW),Math.sin(a)*(RR+k*RW)],nn=(a,k)=>[Math.cos(a)*k,Math.sin(a)*k,Math.sqrt(Math.max(0,1-k*k))+.05];
        const T=[[A[0],Kk[0]],[A[1],Kk[0]],[A[0],Kk[1]],[A[1],Kk[0]],[A[1],Kk[1]],[A[0],Kk[1]]];
        for(const[a,k]of T)push(pt(a,k),nn(a,k));}}
    const star=(L,SH,HZ,off)=>{for(let q=0;q<4;q++){const a=off+q*Math.PI/2,T=[Math.cos(a)*L,Math.sin(a)*L,0],O=[0,0,HZ];
      const s1=[Math.cos(a+Math.PI/4)*SH,Math.sin(a+Math.PI/4)*SH,0],s2=[Math.cos(a-Math.PI/4)*SH,Math.sin(a-Math.PI/4)*SH,0];
      facet(O,T,s1);facet(O,s2,T);}};
    star(.6,.13,.06,-Math.PI/4);      // the four mid-size points, behind
    star(1,.19,.085,-Math.PI/2);      // the four long ones
    return out;
  }
  function drawMetal(arr,glow){
    const d=new Float32Array(arr);gl.useProgram(MP.prog);gl.disable(gl.DEPTH_TEST);
    gl.bindBuffer(gl.ARRAY_BUFFER,mb);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);
    const at=(n,sz,off)=>{gl.enableVertexAttribArray(MP[n]);gl.vertexAttribPointer(MP[n],sz,gl.FLOAT,false,36,off*4);};
    at('p',2,0);at('ax',2,2);at('k',1,4);at('fn',3,5);at('fl',1,8);
    gl.uniform2f(MP.res,FW,FH);gl.drawArrays(gl.TRIANGLES,0,d.length/9);
    for(const n of['ax','k','fn','fl'])gl.disableVertexAttribArray(MP[n]);
  }
  function drawScene(){
    const glow=[glowC[0]*glowI,glowC[1]*glowI,glowC[2]*glowI];
    gl.viewport(0,0,FW,FH);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if(M.mode){drawBands();return;}
    cloths.forEach((c,i)=>{drawCloth(c,glow);if(!M.mode)drawMetal(metalPole(M.poles[i]),glow);});if(!M.mode)drawMetal(metalRose(),glow);
  }

  /* ---------- fallback compass rose (no WebGL): eight silver points ---------- */
  function drawRose(clear){
    const g=ox,{base:c,rose:R}=M;g.setTransform(1,0,0,1,0,0);if(clear)g.clearRect(0,0,FW,FH);g.save();g.translate(c.x,c.y);
    g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=R*.08;
    const point=(a,len,wd)=>{const ca=Math.cos(a),sa=Math.sin(a),tx=ca*len,ty=sa*len,px=-sa*wd,py=ca*wd;
      // each point is a ridge: the half facing the light is bright, the other in shade
      const lit=Math.cos(a+Math.PI*.75)>0;
      g.fillStyle=lit?'#f4f6f9':'#c3c8cf';g.beginPath();g.moveTo(0,0);g.lineTo(tx,ty);g.lineTo(px,py);g.closePath();g.fill();
      g.fillStyle=lit?'#7d848e':'#5c626b';g.beginPath();g.moveTo(0,0);g.lineTo(tx,ty);g.lineTo(-px,-py);g.closePath();g.fill();};
    for(let i=0;i<4;i++)point(Math.PI/4+i*Math.PI/2,R*.6,R*.12);      // north-east, south-east…
    for(let i=0;i<4;i++)point(-Math.PI/2+i*Math.PI/2,R,R*.16);         // north, east, south, west
    g.shadowColor='transparent';
    const hub=g.createRadialGradient(-R*.03,-R*.03,0,0,0,R*.11);hub.addColorStop(0,'#ffffff');hub.addColorStop(1,'#7c828b');
    g.fillStyle=hub;g.beginPath();g.arc(0,0,R*.095,0,Math.PI*2);g.fill();
    g.restore();
  }

  /* ---------- fallback without WebGL: flat waving strips, same layout ---------- */
  let flat=null;
  function drawFlat(t){
    const g=ox;if(!flat)flat={fr:flagPic('fr',160),cn:flagPic('cn',160),us:flagPic('us',160),hk:flagPic('hk',160),mo:flagPic('mo',160)};
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,FW,FH);
    if(M.mode){for(const p of M.poles)g.drawImage(p.pic||(p.pic=flagPic(p.k,Math.round(p.h),M.asp)),0,p.y,FW,p.h);return;}   // the bands, still
    for(const p of M.poles){
      const src=flat[p.k],fh=M.fh,fw=fh*ASPECT[p.k],down=[-p.dx,-p.dy],f=norm2(p.side,.9),cols=30,sw=src.width/cols;
      for(let i=0;i<cols;i++){const u=i/cols,w=reduce?0:fh*.06*u*Math.sin(u*7-t*2.2+p.ph);
        g.setTransform(f[0]*fw/src.width,f[1]*fw/src.width,down[0]*fh/src.height,down[1]*fh/src.height,p.top.x+f[0]*fw*u+down[0]*(w+M.pw*.8),p.top.y+f[1]*fw*u+down[1]*(w+M.pw*.8));
        g.drawImage(src,i*sw,0,sw+.8,src.height,0,0,sw+.8,src.height);}
      g.setTransform(1,0,0,1,0,0);g.strokeStyle='#d5d9df';g.lineWidth=M.pw;g.beginPath();g.moveTo(M.base.x,M.base.y);g.lineTo(p.top.x,p.top.y);g.stroke();
      g.fillStyle='#e8ebef';g.save();g.translate(p.top.x,p.top.y);g.rotate(p.a);const a=M.pw*1.05;g.beginPath();g.moveTo(0,-a*3.1);g.lineTo(a*1.1,-a*.95);g.lineTo(0,-a*.1);g.lineTo(-a*1.1,-a*.95);g.closePath();g.fill();g.restore();
    }
  }

  /* ---------- fireworks ---------- */
  const SHOW=15000;let showStart=0,skyDone=PHONE,skyFade=0;
  const rockets=[],sparks=[];let nextLaunch=0,flash=0,flashHue=0,glowI=0,glowC=[1,1,1];
  const rnd=(a,b)=>a+Math.random()*(b-a);
  const PALETTE=[0,12,28,45,58,90,130,165,190,210,235,265,290,320,340];
  const hsl=h=>{const f=n=>{const k=(n+h/30)%12;return .5-.5*Math.max(-1,Math.min(k-3,9-k,1));};return[f(0),f(8),f(4)];};
  function launch(){const x=rnd(W*.08,W*.92),ty=rnd(H*.08,H*.4);
    rockets.push({x,y:H+10,vx:rnd(-.6,.6)*dpr,vy:-Math.sqrt(2*.06*dpr*(H+10-ty))*1.02,ty,h:PALETTE[Math.random()*PALETTE.length|0]});}
  function burst(r){
    const kind=Math.random(),N=Math.round(rnd(70,130)),sp=rnd(2.6,4.4)*dpr*(Math.min(W,H)/(700*dpr)+.55);
    const multi=kind<.22,ring=kind>.82,willow=kind>.66&&kind<=.82,h2=(r.h+rnd(60,180))%360;
    for(let i=0;i<N;i++){const a=Math.PI*2*i/N+rnd(-.05,.05),v=ring?sp:sp*Math.pow(Math.random(),.45);
      const hue=multi?PALETTE[Math.random()*PALETTE.length|0]:(i%3===0&&!ring?h2:r.h);
      sparks.push({x:r.x,y:r.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,decay:willow?rnd(.006,.009):rnd(.011,.018),
        hue,light:willow?62:rnd(58,72),drag:willow?.985:.975,g:willow?.035*dpr:.05*dpr,glitter:Math.random()<.25});}
    flash=Math.min(.2,flash+.1);flashHue=r.h;
    const c=hsl(r.h);glowC=[c[0]*.13,c[1]*.13,c[2]*.13];glowI=Math.min(1,glowI+.5);
  }
  function sizeSky(){const r=sky.getBoundingClientRect();W=Math.max(1,Math.round(r.width*dpr));H=Math.max(1,Math.round(r.height*dpr));sky.width=W;sky.height=H;sx.fillStyle='#000';sx.fillRect(0,0,W,H);}
  function stepSky(dt){
    const g=sx;g.globalCompositeOperation='source-over';g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,0,W,H);
    if(flash>0){g.fillStyle=`hsla(${flashHue},80%,55%,${flash*.07})`;g.fillRect(0,0,W,H);flash*=.85;}
    g.globalCompositeOperation='lighter';
    for(let i=rockets.length-1;i>=0;i--){const r=rockets[i],px=r.x,py=r.y;r.x+=r.vx*dt;r.y+=r.vy*dt;r.vy+=.06*dpr*dt;
      g.strokeStyle=`hsla(${r.h},90%,80%,.9)`;g.lineWidth=1.6*dpr;g.beginPath();g.moveTo(px,py+6*dpr);g.lineTo(r.x,r.y);g.stroke();
      if(r.vy>=-.5*dpr||r.y<=r.ty){burst(r);rockets.splice(i,1);}}
    for(let i=sparks.length-1;i>=0;i--){const s=sparks[i],px=s.x,py=s.y;
      s.vx*=Math.pow(s.drag,dt);s.vy=s.vy*Math.pow(s.drag,dt)+s.g*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=s.decay*dt;
      if(s.life<=0){sparks.splice(i,1);continue;}
      const a=s.life*(s.glitter?(Math.random()<.5?1:.25):1);
      g.strokeStyle=`hsla(${s.hue},100%,${s.light}%,${a})`;g.lineWidth=(1.1+s.life*1.4)*dpr;g.beginPath();g.moveTo(px,py);g.lineTo(s.x,s.y);g.stroke();
      if(s.life>.7){g.fillStyle=`hsla(${s.hue},100%,92%,${(s.life-.7)*2})`;g.fillRect(s.x-dpr,s.y-dpr,2*dpr,2*dpr);}}
    glowI*=Math.pow(.93,dt);
  }
  function staticSky(){ // reduced motion: a few bursts frozen in time
    sizeSky();sx.globalCompositeOperation='lighter';
    for(let k=0;k<6;k++){const cx=rnd(W*.12,W*.88),cy=rnd(H*.1,H*.38),h=PALETTE[k*2],R=rnd(.07,.12)*Math.min(W,H);
      for(let i=0;i<70;i++){const a=i/70*Math.PI*2,r=R*Math.pow(Math.random(),.4);sx.strokeStyle=`hsla(${h},100%,65%,.8)`;sx.lineWidth=1.4*dpr;
        sx.beginPath();sx.moveTo(cx+Math.cos(a)*r*.6,cy+Math.sin(a)*r*.6);sx.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r+r*.05);sx.stroke();}}
  }

  /* ---------- running it ---------- */
  let useGL=!!gl;
  if(useGL){try{glInit();}catch(e){useGL=false;console.warn('finale: WebGL off',e);}}
  let roseDrawn=false;
  function render(t){if(useGL){drawScene();if(!roseDrawn){ox.clearRect(0,0,FW,FH);roseDrawn=true;}}else{drawFlat(t);if(!M.mode)drawRose(false);}}
  function frame(now){
    raf=0;if(!running)return;
    const dt=Math.min(3,(now-last)/16.67),sec=Math.min(.05,(now-last)/1000);last=now;
    const live=now-showStart<SHOW;
    if(live&&!PHONE&&now>=nextLaunch){const n=Math.random()<.3?3:Math.random()<.5?2:1;for(let i=0;i<n;i++)launch();nextLaunch=now+rnd(420,1100);}
    if(!skyDone){stepSky(dt);if(!live&&!rockets.length&&!sparks.length){skyFade=(skyFade||0)+dt;if(skyFade>90){sx.globalCompositeOperation='source-over';sx.fillStyle='#000';sx.fillRect(0,0,W,H);skyDone=true;}}}
    if(useGL){acc+=sec;let s=0;while(acc>=DT&&s<5){simT+=DT;for(const c of cloths)step(c,simT);acc-=DT;s++;}if(s===5)acc=0;}
    else simT+=sec;
    render(simT);raf=requestAnimationFrame(frame);
  }
  function start(){if(running||root.hidden)return;last=performance.now();
    if(reduce){if(!PHONE)staticSky();render(simT);return;}
    running=true;if(!showStart)showStart=last;if(performance.now()-showStart<SHOW&&!PHONE)for(let i=0;i<3;i++)launch();raf=requestAnimationFrame(frame);}
  function stop(){running=false;if(raf)cancelAnimationFrame(raf);raf=0;}
  function resize(){roseDrawn=false;dpr=Math.min(2,window.devicePixelRatio||1);sizeSky();layout();if(useGL)initCloths(reduce?360:150);render(simT);if(reduce&&!PHONE)staticSky();}
  let rt=0;addEventListener('resize',()=>{if(root.hidden)return;clearTimeout(rt);rt=setTimeout(resize,120);});
  document.addEventListener('visibilitychange',()=>{if(root.hidden||reduce)return;if(document.hidden)stop();else start();});
  if(useGL)glc.addEventListener('webglcontextlost',e=>{e.preventDefault();useGL=false;});
  resize();
  // the show begins as the opening flag is pulled away
  if(window.TripSplash&&TripSplash.active)TripSplash.onReveal(()=>{root.classList.add('intro');start();flipIn();});
  else{root.classList.add('intro');start();flipIn();}
})();
