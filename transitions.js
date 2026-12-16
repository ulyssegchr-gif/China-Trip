/* Between two cities: while the next city's page comes up, a short scene of the journey covers the screen.
   - lights: the landing page's night skyline of the city switches off building by building, a beat of dark,
             then the next city's buildings light up, each in its own way
   TripTrans.run(fromCity, toCity, swap) plays it; swap() shows the new page while the screen is covered. */
(function(){
const EN=window.TRIP_LANG==='en';
// the legs Ulysse takes by train, with their day and how long the fastest train takes
const LEGS={'hk-sz':{d:19,m:5,time:'14 MIN'},'sz-gz':{d:22,m:5,time:'35 MIN'},'gz-sh':{d:25,m:5,time:'6 H 45'}};
const MON={5:EN?'MAY':'MAI',6:EN?'JUNE':'JUIN'};
const leg=(a,b)=>{const L=LEGS[a.id+'-'+b.id]||LEGS[b.id+'-'+a.id];return L?{day:`${L.d} ${MON[L.m]}`,time:L.time}:{day:'',time:''};};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),seg=(t,a,b)=>clamp((t-a)/(b-a));
const sine=t=>-(Math.cos(Math.PI*t)-1)/2;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let job=null;   // the transition playing
function overlay(tag,cls){const e=document.createElement(tag);e.className='tr-ov '+cls;document.body.appendChild(e);return e;}

/* ---------- lights out, lights on: the landing page's own night skyline (same pictures, same window lights, same glows,
   the Canton Tower's rainbow and the CTF's twinkling crown, the red beacons), switched off and on building by building.
   Each building has its own way of lighting up (see planCity); lights out is the same, played backwards.
   A tap or a key skips to the end. ---------- */
const FL=[0,.7,.15,.9,.35,1];   // a light flickers as it catches
const LBX={hk:[[.06,.265],[.275,.45],[.475,.715],[.745,.935]],sz:[[.005,.21],[.23,.43],[.505,.725],[.775,.965]],
           gz:[[0,.385],[.385,.52],[.555,.715],[.755,.99]],sh:[[.015,.25],[.255,.41],[.43,.615],[.675,.94]]};
const LST=[0,.1,.2,.3],LLEN=.5,LWIN=.58;   // when each building starts (left to right, overlapping) and how long it takes; windows come last
const hs=(x,y)=>{let q=x*374761393+y*668265263;q=(q^(q>>>13))*1274126177;return((q^(q>>>16))>>>0)/4294967295;};
// every pixel of the picture: when it comes on (0 → 1), and how. md: 0 the building's dark body, 1 a neon that flickers as it
// catches, 2 a soft fade, 4 a light with a bright head running ahead of it, 5 a window. bk: after this, three quick blinks.
function planCity(id,L,w,h){
  const N=w*h,on=new Float32Array(N).fill(-1),sf=new Float32Array(N).fill(.03),md=new Uint8Array(N),bk=new Float32Array(N);
  const A=i=>L[i*4+3],R=i=>L[i*4]/255,G=i=>L[i*4+1]/255,B=i=>L[i*4+2]/255,cl=clamp;
  const bld=LBX[id].map(([a,b],k)=>{const x0=Math.floor(a*w),x1=Math.min(w,Math.ceil(b*w));let top=h,bot=0;
    const lf=new Int32Array(h).fill(-1),rt=new Int32Array(h).fill(-1);
    for(let y=0;y<h;y++)for(let x=x0;x<x1;x++)if(A(y*w+x)>30){if(lf[y]<0)lf[y]=x;rt[y]=x;if(y<top)top=y;if(y>bot)bot=y;}
    return{k,x0,x1,top,bot,lf,rt,s:LST[k],e:LST[k]+LLEN,drop:0};});
  const win=(i,x,y,b)=>{const t0=Math.max(b.e-.1,LWIN),cx=x/3|0,cy=y/3|0;md[i]=5;sf[i]=.02;on[i]=b.drop&&hs(cy,cx)<b.drop?9:t0+hs(cx,cy)*(.96-t0);};   // on some towers, some windows stay dark
  const set=(i,b,t,m,s)=>{on[i]=b.s+LLEN*cl(t);md[i]=m;if(s)sf[i]=s;};
  const WK=['hk3','gz1','gz3','sh1','sh3'];   // facades whose dim white specks are windows
  for(const b of bld){const{x0,x1,top,bot}=b,th=Math.max(1,bot-top),bw=x1-x0,key=id+b.k;
    // rows of light across a building (the blue rays, the gold bands, the floor lines), numbered from the foot
    const rowsOf=test=>{const lit=new Uint8Array(h+1);for(let y=top;y<=bot;y++){let n=0,m=0;for(let x=x0;x<x1;x++){const i=y*w+x;if(A(i)>30){m++;if(test(i))n++;}}lit[y]=m&&n>m*.45?1:0;}
      const ix=new Int32Array(h).fill(-1);let k=-1;for(let y=bot;y>=top;y--)if(lit[y]){if(!lit[y+1])k++;ix[y]=k;}return{ix,n:k+1};};
    const rows=key==='sz0'?rowsOf(i=>B(i)>.45&&B(i)>R(i)*1.3):key==='gz1'?rowsOf(i=>R(i)>B(i)*1.5&&R(i)>.4):key==='sh1'?rowsOf(i=>G(i)>.55&&B(i)>.6&&R(i)<.45):null;
    // Jin Mao: for each row, the lit setback line at or below it (its light shines up the tier above it)
    const nl=new Int32Array(h).fill(-1);if(key==='sh1'){let cur=-1;for(let y=bot;y>=top;y--){if(rows.ix[y]>=0)cur=y;nl[y]=cur;}}
    for(let y=top;y<=bot;y++)for(let x=x0;x<x1;x++){const i=y*w+x;if(A(i)<=8)continue;
      const r=R(i),g=G(i),bb=B(i),mx=Math.max(r,g,bb),mn=Math.min(r,g,bb),sat=mx?(mx-mn)/mx:0,yb=(y-top)/th,u=1-yb,xb=(x-x0)/bw;
      const W_=Math.max(1,b.rt[y]-b.lf[y]),s=(x-b.lf[y])/W_;   // across the tower at this height: 0 its left edge, 1 its right edge
      on[i]=b.s+LLEN*(key==='sh3'?.58+.12*yb:.08*u);md[i]=0;   // the body comes up from the foot as the building starts (the Shanghai Tower's: only once its band has reached the top)
      if(!(mx>.42||(sat>.45&&mx>.25)||(key==='sz2'&&mx>.2)||(key==='sz3'&&mx>.16))){if(mx>.24&&sat<.4&&WK.includes(key))win(i,x,y,b);continue;}
      switch(key){
      case'hk0':set(i,b,.05+Math.floor(yb*9)/9*.85,1);break;   // the sign tower: its letters light line by line from the top
      case'hk1':set(i,b,.05+Math.floor(u*16)/16*.8,1);bk[i]=b.e+.02;break;   // The Center: line by line from the foot, then a few blinks
      case'hk2':md[i]=4;sf[i]=.02;on[i]=-2;break;   // Bank of China: see below, the light runs along its bracing
      case'hk3':if(r>bb*1.4&&sat>.3)set(i,b,.1+yb*2,2,.06);else win(i,x,y,b);break;   // IFC: the gold crown pours down
      case'sz0':{const k=rows.ix[y];   // Shun Hing: blue rays from the foot up, one left → right, the next right → left; the tops last, the spires blinking
        if(k>=0&&bb>r)set(i,b,(k+(k%2?1-xb:xb))/rows.n*.82,2,.012);else if(bb>r*1.2&&yb>.25)set(i,b,u*.8,2,.04);else{set(i,b,.86,1);bk[i]=b.e+.03;}break;}
      case'sz1':if(r>bb*1.8&&r>g*1.6)set(i,b,.05+u*.3,2,.08);else set(i,b,.35+Math.floor(yb*7)/7*.6,1);break;   // KK100: the red rises, then the characters from the top
      case'sz2':if(sat<.35&&bb>.55&&Math.abs(s-.5)<.22)set(i,b,u*.45,4,.02);else set(i,b,.42+yb*.58,2,.09);break;   // Ping An: the white lines run up, then the colours fall from the crown
      case'sz3':set(i,b,Math.floor((1-Math.acos(cl(1-2*s,-1,1))/Math.PI)*22)/22*.9,1,.02);break;   // China Resources: rib by rib, around the tower from right to left
      case'gz0':set(i,b,u*.8+xb*.2,2,.05);break;   // the opera house: up from the water
      case'gz1':   // IFC: the diagrid, then its gold bands from left to right, top band first; the windows last
        if(y/h>.92&&(sat<.25||(g>r&&g>bb*.8)))set(i,b,u*.5,2,.05);
        else if(rows.ix[y]>=0&&r>bb*1.4&&yb>.04)set(i,b,.3+xb*.4+(rows.n-1-rows.ix[y])*.04,2,.03);
        else if(yb<.04)set(i,b,.85,1);else if(sat>.25&&bb>r)set(i,b,u*.3,2,.05);else win(i,x,y,b);break;
      case'gz2':set(i,b,.98,2,.05);break;   // the Canton Tower's mast; its lattice is the landing's rainbow, drawn over it
      case'gz3':if(yb<.42)set(i,b,yb/.42*.35,1,.02);else win(i,x,y,b);break;   // CTF: the crown first, then the windows
      case'sh0':{const yf=y/h,sph=Math.abs(yf-.869)<.044||Math.abs(yf-.588)<.039||Math.abs(yf-.476)<.014;   // Oriental Pearl: the three spheres first, then the column from the foot
        if(sph)set(i,b,.05+hs(x>>2,y>>2)*.2,1);else set(i,b,.3+u*.7,2,.04);break;}
      case'sh1':{const yf=y/h,CR=1-160/312,LT=1-172.4/312;   // Jin Mao: the lit setback lines from the top down, each with the light it throws up;
        // then the pink crown from its foot up; then the bright lantern and spire blink; then the windows
        if(yf<LT){set(i,b,.74+(LT-yf)*.6,1,.02);bk[i]=b.e+.03;}
        else if(yf<CR)set(i,b,.42+(CR-yf)/(CR-LT)*.3,2,.03);
        else if(r>bb&&r>g*1.1)win(i,x,y,b);
        else{const ly=nl[y]>=0?nl[y]:bot,crY=Math.round(CR*h);set(i,b,.02+.36*clamp((ly-crY)/Math.max(1,bot-crY)),rows.ix[y]>=0?1:2,rows.ix[y]>=0?.02:.04);}
        break;}
      case'sh2':set(i,b,u*.9,2,.04);break;   // World Financial Center: up from the foot
      case'sh3':{const xc=(.14563*(y/h)**2+.02667*(y/h)+.72743)*w;   // Shanghai Tower: the band winds up, lights the crown; the rings pour down; then windows
        if(Math.abs(x-xc)<w*.0095&&mx>.6&&r>g)set(i,b,u*.55,4,.015);else if(yb<.12)set(i,b,.6+(yb/.12)*.04,2,.07);
        else if(sat>.3&&bb>r&&g>r*1.5)set(i,b,.7+Math.floor(yb*10)/10*.25,2,.03);
        else if(sat>.3&&bb>g)set(i,b,.58+.12*yb,2,.05);   // the violet glow on the glass comes with the rest of the tower
        else win(i,x,y,b);break;}
      default:set(i,b,u,2);}}
    if(key==='hk2'){   // Bank of China: the light enters at the top of the masts and runs down every line of the bracing, splitting at
      // each joint, so rays travel along the diagonals, the Xs and the triangles: each lit pixel comes on at its distance along the lines
      // only the bright cores of the lines carry the light; the glow around a line takes the time of the line it surrounds
      const core=i=>Math.max(L[i*4],L[i*4+1],L[i*4+2])>178;
      const dist=new Float32Array(N).fill(-1),Q=new Int32Array(N);let maxd=1;
      const flood=(i0,d0)=>{let a=0,z=0;Q[z++]=i0;dist[i0]=d0;while(a<z){const i=Q[a++],x=i%w,y=(i-x)/w,dv=dist[i]+1;if(dv>maxd)maxd=dv;
        for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx<x0||xx>=x1||yy<top||yy>bot)continue;const j=yy*w+xx;if(on[j]===-2&&dist[j]<0&&core(j)){dist[j]=dv;Q[z++]=j;}}}};
      for(let y=top;y<=bot;y++)for(let x=x0;x<x1;x++){const i=y*w+x;if(on[i]===-2&&dist[i]<0&&core(i))flood(i,(y-top)*.9);}
      {let a=0,z=0;for(let i=0;i<N;i++)if(dist[i]>=0)Q[z++]=i;   // the glow: outwards from the cores, same time, a soft fade without the bright head
        while(a<z){const i=Q[a++],x=i%w,y=(i-x)/w;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx<x0||xx>=x1||yy<top||yy>bot)continue;const j=yy*w+xx;
          if(on[j]===-2&&dist[j]<0){dist[j]=dist[i];md[j]=2;sf[j]=.03;Q[z++]=j;}}}}
      for(let i=0;i<N;i++)if(on[i]===-2&&dist[i]<0){dist[i]=0;md[i]=2;}
      for(let y=top;y<=bot;y++)for(let x=x0;x<x1;x++){const i=y*w+x;if(on[i]===-2)on[i]=b.s+LLEN*(.02+.92*dist[i]/maxd);}}}
  // in the dark: bodies dim, lights out (a deep blue-black where they were)
  const dark=new Uint8ClampedArray(N*4);
  for(let i=0;i<N;i++){const p=i*4;if(md[i]===0||on[i]<0){dark[p]=L[p]*.3;dark[p+1]=L[p+1]*.3;dark[p+2]=L[p+2]*.34;}else{dark[p]=7+L[p]*.05;dark[p+1]=10+L[p+1]*.05;dark[p+2]=24+L[p+2]*.07;}dark[p+3]=L[p+3];}
  return{w,h,on,sf,md,bk,dark,bld:bld.map(b=>({s:b.s,e:b.e}))};}
function paintCity(P,L,q,D){
  const{on,sf,md,bk,dark,w,h}=P,N=w*h;
  for(let i=0;i<N;i++){const p=i*4;if(!L[p+3]){D[p+3]=0;continue;}
    const m=md[i],e=(q-on[i])/sf[i];let f,gl=0;
    if(e<=0)f=0;else if(e>=1)f=1;else f=(m===1||m===5)?FL[Math.min(5,e*6|0)]:e*e*(3-2*e);
    if(m===4&&e>0&&e<3)gl=1-Math.abs(e-1)/2;   // the bright head of a running light
    if(bk[i]&&q>bk[i]){const tb=(q-bk[i])/.012;if(tb<6&&(tb|0)%2===0)f*=.12;}
    let r=dark[p]+(L[p]-dark[p])*f,g=dark[p+1]+(L[p+1]-dark[p+1])*f,b=dark[p+2]+(L[p+2]-dark[p+2])*f;
    if(gl>0){r+=(255-r)*gl*.75;g+=(255-g)*gl*.75;b+=(255-b)*gl*.75;}
    D[p]=r;D[p+1]=g;D[p+2]=b;D[p+3]=L[p+3];}}
// the landing's rainbow for the Canton Tower (hsl(h,100%,62%))
const RB=(()=>{const a=new Uint8ClampedArray(360*3);for(let i=0;i<360;i++){const hh=i/60,x=1-Math.abs(hh%2-1);let c;
  c=hh<1?[1,x,0]:hh<2?[x,1,0]:hh<3?[0,1,x]:hh<4?[0,x,1]:hh<5?[x,0,1]:[1,0,x];for(let j=0;j<3;j++)a[i*3+j]=(c[j]*.76+.24)*255;}return a;})();
// the landing's soft halos: [x, height, radius, colour, strength, building, when within its lighting (0–1), pulse, pulse speed]
const LGLOW={hk:[[51,226,13,'90,160,255',.22,0,0],[98,158,9,'80,230,220',.2,1,.5],[200,188,12,'255,190,90',.2,3,.2,.06,.8],[51,150,22,'240,140,220',.1,0,.4]],
  sz:[[400,238,18,'255,120,70',.14,2,.6,.05,.7],[400,272,11,'90,150,255',.18,2,.45],[345,150,20,'255,50,50',.1,1,.1],[298,148,13,'170,200,255',.16,0,.85],[452,176,8,'255,240,215',.14,3,.6]],
  gz:[[597,203,10,'255,200,110',.2,1,.4,.05,.8],[683,232,14,'170,200,255',.18,3,.2],[553,8,26,'120,255,230',.12,0,.3]],
  sh:[[793,42,26,'255,80,170',.22,0,.05,.08,.9],[793,127,22,'190,110,255',.2,0,.05,.08,.9],[880,228,14,'60,220,255',.1,2,.6],[942,288,16,'150,120,255',.2,3,.62],[836.5,172,11,'255,80,200',.22,1,.62]]};
const sstep=v=>{v=clamp(v);return v*v*(3-2*v);};
// one city, ready to draw at a given size: its picture planned pixel by pixel, its windows, twinkles and beacons
function readyCity(id,V,S,d){
  const D=window.TripSkyData,img=D.img[id],[ux,uw,uh]=D.box[id],ph=Math.min(1000,Math.round(uh*V*d)),pw=Math.round(ph*img.naturalWidth/img.naturalHeight);
  const key=id+ph;if(readyCity[key])return readyCity[key];
  const c=document.createElement('canvas');c.width=pw;c.height=ph;const g=c.getContext('2d');g.drawImage(img,0,0,pw,ph);
  const L=g.getImageData(0,0,pw,ph).data,P=planCity(id,L,pw,ph),buf=g.createImageData(pw,ph);
  const bOf=x=>{const f=(x-ux)/uw;let k=0;LBX[id].forEach(([a,b],j)=>{if(f>=a-.02&&f<=b+.02)k=j;});return k;};
  const wt=k=>{const t0=Math.max(P.bld[k].e-.1,LWIN);return t0+Math.random()*(.96-t0);};
  const[WL,WK_]=D.win[id],wins=[],fewer=id==='sh';
  for(let i=0;i<WL.length;i+=3){const kind=WL[i+2],[ww,hh,col]=WK_[kind],k=bOf(WL[i]);
    if(fewer&&Math.random()>(k===1||k===3?.55:1))continue;
    wins.push({x:WL[i],h:WL[i+1],w:ww,hh,c:col,a:id==='gz'&&kind===4?.9:id==='gz'?.85:.8,on:Math.random()<(id==='gz'&&kind===3?.8:id==='gz'?.6:.55),t:wt(k)});}
  const tw=id==='gz'?D.GZS.map(([x,h2],i)=>({x,h:h2,i,t:P.bld[3].s+LLEN*Math.random()*.35})):[];
  return readyCity[key]={id,c,g,L,P,buf,ux,uw,uh,wins,tw,bea:id==='gz'?[...D.bea.gz,[650.2,286.2]]:D.bea[id],lastQ:-1};}
// the Canton Tower's lattice in the landing's turning rainbow, revealed by a light that spirals up it along its bands
const ct={};
function cantonLattice(cw,chh,q,t){
  const D=window.TripSkyData;
  if(ct.w!==cw||ct.h!==chh){ct.w=cw;ct.h=chh;ct.c=document.createElement('canvas');ct.c.width=cw;ct.c.height=chh;ct.g=ct.c.getContext('2d');
    ct.g.drawImage(D.GZCT,0,0,cw,chh);const m=ct.g.getImageData(0,0,cw,chh).data;ct.a=new Uint8Array(cw*chh);for(let i=0;i<cw*chh;i++)ct.a[i]=m[i*4+3];
    ct.lf=new Int32Array(chh);ct.rt=new Int32Array(chh);for(let y=0;y<chh;y++){let l=-1,r=-1;for(let x=0;x<cw;x++)if(ct.a[y*cw+x]>20){if(l<0)l=x;r=x;}ct.lf[y]=l;ct.rt[y]=r;}
    ct.buf=ct.g.createImageData(cw,chh);}
  const Dd=ct.buf.data,a=.62,Lg=chh*.62,mx=cw/2,my=chh/2,sx=mx-Math.sin(a)*Lg,sy=my+Math.cos(a)*Lg,dx=Math.sin(a)*2*Lg,dy=-Math.cos(a)*2*Lg,dd=dx*dx+dy*dy;
  const PITCH=.5,F=q*(1+PITCH);   // the lit part: everything under a helix that climbs the tower
  for(let y=0;y<chh;y++){const u=1-y/chh,l=ct.lf[y],r=ct.rt[y],wd=Math.max(1,r-l);
    for(let x=0;x<cw;x++){const i=y*cw+x,p=i*4,al=ct.a[i];if(!al||l<0){Dd[p+3]=0;continue;}
      const th=Math.acos(clamp(1-2*(x-l)/wd,-1,1))/Math.PI,e=(F-PITCH*th-u)/.025;
      if(e<=0){Dd[p+3]=0;continue;}
      const f=((x-sx)*dx+(y-sy)*dy)/dd,hu=((((f*600-t*28)%360)+360)%360|0)*3,gl=e<3?1-Math.abs(e-1)/2:0;
      Dd[p]=RB[hu]+(255-RB[hu])*gl*.7;Dd[p+1]=RB[hu+1]+(255-RB[hu+1])*gl*.7;Dd[p+2]=RB[hu+2]+(255-RB[hu+2])*gl*.7;Dd[p+3]=al*Math.min(1,e);}}
  ct.g.putImageData(ct.buf,0,0);return ct.c;}
async function lights(a,b,swap,st){
  const D=window.TripSkyData;if(!D)return swap();
  await Promise.race([Promise.all([D.img[a.id],D.img[b.id],D.GZCT].map(im=>im.decode?im.decode().catch(()=>{}):0)),wait(1500)]);
  if(st.stopped||![D.img[a.id],D.img[b.id]].every(im=>im.complete&&im.naturalWidth))return swap();
  const L=leg(a,b),wrap=overlay('div','tr-lights');
  wrap.innerHTML=`<canvas></canvas><div class="tr-lt"><p class="tr-le"></p><h2 class="tr-ln"></h2><p class="tr-lz" lang="zh"></p><p class="tr-ld"></p></div>`;
  const cv=wrap.querySelector('canvas'),d=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=Math.round(W*d);cv.height=Math.round(H*d);
  const fc=cv.getContext('2d');
  const txt=wrap.querySelector('.tr-lt'),put=c=>{wrap.querySelector('.tr-le').textContent=`${a.name} → ${b.name}${L.time?' · '+L.time:''}`;wrap.querySelector('.tr-ln').textContent=c.name;
    wrap.querySelector('.tr-lz').textContent=c.zh||'';wrap.querySelector('.tr-ld').textContent=`${c.dates||''}${c.nights?' · '+c.nights+' '+(EN?'nights':'nuits'):''}`;};
  put(a);
  // the city stands at the foot of the screen, in front of the dark, and never reaches into the words
  const room=H-txt.getBoundingClientRect().bottom-36;
  const scale=id=>{const[,uw,uh]=D.box[id];let V=Math.max(160,Math.min(room,H*.66))/uh;if(uw*V/1.1>W*.5)V=W*.5*1.1/uw;return{V,S:V/1.1};};
  const sa=scale(a.id),sb=scale(b.id),CA=readyCity(a.id,sa.V,sa.S,d),CB=readyCity(b.id,sb.V,sb.S,d);
  function city(C,sc,q,t,al,GY){
    const{V,S}=sc,ox=W/2-C.uw*S/2,P=(x,hh)=>[ox+(x-C.ux)*S,GY-hh*V];fc.globalAlpha=al;
    // the picture, lit as far as q
    const qq=Math.round(q*2000)/2000;if(qq!==C.lastQ){paintCity(C.P,C.L,q,C.buf.data);C.g.putImageData(C.buf,0,0);C.lastQ=qq;}
    fc.imageSmoothingQuality='high';fc.drawImage(C.c,ox,GY-C.uh*V,C.uw*S,C.uh*V);
    // the landing's window lights: each building's come on last, at random
    for(const w of C.wins){if(Math.random()<.0005)w.on=!w.on;if(!w.on)continue;const e=(q-w.t)/.02;if(e<=0)continue;const f=e>=1?1:FL[Math.min(5,e*6|0)];
      fc.fillStyle=`rgba(${w.c},${(w.a*f).toFixed(3)})`;const[px,py]=P(w.x,w.h);fc.fillRect(px,py,w.w*S,w.hh*V);}
    const glow=(x,hh,r,col)=>{const[px,py]=P(x,hh),gg=fc.createRadialGradient(px,py,0,px,py,r);gg.addColorStop(0,col);gg.addColorStop(1,'rgba(0,0,0,0)');fc.fillStyle=gg;fc.beginPath();fc.arc(px,py,r,0,7);fc.fill();};
    for(const[x,hh,r,col,s,k,f0,pa,pw]of LGLOW[C.id]){const v=sstep((q-(C.P.bld[k].s+LLEN*f0))/.08);if(v<=0)continue;glow(x,hh,r*S,`rgba(${col},${((s+(pa?pa*Math.sin(t*pw):0))*v).toFixed(3)})`);}
    if(C.id==='gz'){   // the Canton Tower: the lattice spirals into light; the CTF's crown twinkles
      const G_=D.GZC,b2=C.P.bld[2],qc=clamp((q-b2.s)/(LLEN*.9));
      if(qc>0&&D.GZCT.complete&&D.GZCT.naturalWidth){const[px,py]=P(G_.x,G_.top),pw=G_.w*S,ph=G_.h*V,lat=cantonLattice(Math.max(1,Math.ceil(pw*d)),Math.max(1,Math.ceil(ph*d)),qc,t);
        fc.drawImage(lat,px,py,pw,ph);fc.globalCompositeOperation='lighter';fc.globalAlpha=al*.75;fc.drawImage(lat,px,py,pw,ph);fc.globalCompositeOperation='source-over';fc.globalAlpha=al;
        const hh=(((-t*28)%360)+360)%360,v=sstep((qc-.7)/.3);glow(G_.x+G_.w/2,G_.top-6,16*S,`hsla(${(hh+200)%360},90%,60%,${(.16*v).toFixed(3)})`);glow(G_.x+G_.w/2,G_.top-110,22*S,`hsla(${(hh+100)%360},90%,60%,${(.08*sstep(qc/.5)).toFixed(3)})`);}
      for(const s of C.tw){const e=(q-s.t)/.02;if(e<=0)continue;const f=e>=1?1:FL[Math.min(5,e*6|0)],v=.5+.5*Math.sin(t*(1.2+(s.i%7)*.31)+s.i*2.3);if(v<.3)continue;const[px,py]=P(s.x,s.h);
        fc.fillStyle=`rgba(240,246,255,${((.25+.75*v)*f).toFixed(2)})`;fc.beginPath();fc.arc(px,py,(.3+.45*v)*Math.max(1,S*.7),0,7);fc.fill();}}
    // the red beacons blink all along, lights on or off
    D.bea[C.id].forEach(([x,hh],n)=>{if(Math.sin(t*(1.7+.37*n)+n*2.1)>.45){fc.fillStyle='#ff3b30';fc.beginPath();fc.arc(...P(x,hh),.95*Math.max(1,S),0,7);fc.fill();glow(x,hh,4*Math.max(1,S),'rgba(255,60,48,.35)');}});
    if(C.id==='gz'&&Math.sin(t*2)>.2){fc.fillStyle='#ff3b30';fc.beginPath();fc.arc(...P(650.2,286.2),1.7*Math.max(1,S),0,7);fc.fill();}
    fc.globalAlpha=1;}
  // timeline (ms): the lit city rises, its lights go out, a beat of dark, the page changes, the next city lights up, then sinks away
  const T=9600,OFF=[1300,3300],SW=3400,ON=[3650,8150];
  let skip=0,swapped=false,t0=performance.now();
  const doSkip=()=>{const ms=performance.now()-t0+skip;if(ms<T-1000)skip+=T-1000-ms;};
  wrap.addEventListener('pointerdown',doSkip);addEventListener('keydown',doSkip);
  await new Promise(res=>{const f=now=>{if(st.stopped)return res();const ms=Math.min(T,now-t0+skip),t=ms/1000;
    fc.setTransform(d,0,0,d,0,0);fc.clearRect(0,0,W,H);
    wrap.style.background=`rgba(4,5,12,${Math.min(sine(seg(ms,0,700)),1-sine(seg(ms,T-900,T)))})`;
    if(ms<SW+300)city(CA,sa,1-seg(ms,OFF[0],OFF[1]),t,1-seg(ms,SW,SW+300),H+H*.8*(1-sine(seg(ms,150,1300))));
    if(ms>SW-100)city(CB,sb,seg(ms,ON[0],ON[1]),t,seg(ms,SW-100,SW+300),H+H*.8*sine(seg(ms,T-1000,T)));
    if(ms>=SW&&!swapped){swapped=true;put(b);swap();}
    // the name: there while the city is lit, gone while it is dark
    txt.style.opacity=ms<SW?Math.min(sine(seg(ms,300,900)),1-sine(seg(ms,2500,3150))):Math.min(sine(seg(ms,ON[0]+300,ON[0]+1100)),1-sine(seg(ms,T-1100,T-500)));
    ms<T?requestAnimationFrame(f):res();};requestAnimationFrame(f);});
  removeEventListener('keydown',doSkip);if(!swapped)swap();wrap.remove();}

const KINDS={lights};
window.TripTrans={
  kinds:Object.keys(KINDS),
  kind:()=>window.TRIP_TRANS||'lights',
  // play the scene between two cities; swap() shows the new page while the screen is covered
  async run(a,b,swap){
    if(job){job.st.stopped=true;if(!job.done){job.done=true;job.swap();}document.querySelectorAll('.tr-ov').forEach(e=>e.remove());}
    const st={stopped:false,fast:false},me={st,done:false,swap};me.swapOnce=()=>{if(!me.done){me.done=true;swap();}};job=me;
    try{await KINDS[this.kind()](a,b,me.swapOnce,st);}catch(e){console.warn('transition',e);me.swapOnce();document.querySelectorAll('.tr-ov').forEach(e=>e.remove());}
    me.swapOnce();if(job===me)job=null;}
};
})();
