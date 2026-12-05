/* One interactive map per city: canvas base map (land, built-up areas, parks, water, 4 road classes),
   every metro line from real track geometry, white pins, one red hotel pin, pop-up cards, views, scale bar,
   and the blue "you are here" dot. Line widths follow the real scale (metres per pixel). */
(function(){
const REF=47.6; // metres per pixel that the styling was tuned on
const C={water:'#182658',land:'#212e41',urban:'#2a374a',green:'#1c3f45',r1:'#5d6b86',r2:'#4e5c76',r3:'#45526a',r4:'#3a4659'};
const PIN=(fill,hole)=>`<svg viewBox="0 0 24 32" aria-hidden="true"><path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.2 12 32 12 32s12-11.8 12-20.3C24 5.2 18.6 0 12 0z" fill="${fill}"/><circle cx="12" cy="11.6" r="4.6" fill="${hole}"/></svg>`;
const LOC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>';
const UI=window.TRIP_UI;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const ramp=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
window.TRIP_ESC=esc;window.TRIP_PIN=PIN;
/* Map data ships as small script files (data/xx.js) rather than JSON, so the app also works when
   opened straight from a downloaded folder: browsers refuse to fetch() local files, but load scripts. */
const dataLoads={};
function loadData(city){
  if(dataLoads[city.id])return dataLoads[city.id];
  return dataLoads[city.id]=new Promise((res,rej)=>{
    if(window.TRIP_DATA&&TRIP_DATA[city.id])return res(TRIP_DATA[city.id]);
    const s=document.createElement('script');s.src=city.data;s.async=true;
    s.onload=()=>window.TRIP_DATA&&TRIP_DATA[city.id]?res(TRIP_DATA[city.id]):rej();s.onerror=()=>{delete dataLoads[city.id];rej();};
    document.head.appendChild(s);
  });
}
window.TRIP_LOAD=loadData;

/* ---- for the flights between cities ---- */
const Sat={imgs:null,load(){if(this.imgs)return;this.imgs=(window.TRIP_SAT||[]).map(t=>{const im=new Image();im.decoding='async';im.src=t.src;return Object.assign({im},t);});}};
window.TripSat=Sat;
let landPath=null;
function regionLand(){ // simple coastline of the region, in Mercator radians (y down), under the satellite images
  if(landPath)return landPath;landPath=new Path2D();const reg=window.TRIP_REGION;if(!reg)return landPath;
  const pt=(X,Y)=>{const lng=reg.o[0]+X/reg.q,lat=reg.o[1]+Y/reg.q;return[lng*Math.PI/180,-Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))];};
  for(const poly of reg.land)for(const ring of poly){let x=ring[0],y=ring[1],q=pt(x,y);landPath.moveTo(q[0],q[1]);
    for(let i=2;i<ring.length;i+=2){x+=ring[i];y+=ring[i+1];q=pt(x,y);landPath.lineTo(q[0],q[1]);}landPath.closePath();}
  return landPath;
}
// top-down airliner and high-speed train, nose pointing right (+x), in screen pixels
const PLANE=new Path2D('M25 0C25-1.8 23.2-3.2 19.5-3.3L-17-2.8C-21-2.7-24-1.6-24 0S-21 2.7-17 2.8L19.5 3.3C23.2 3.2 25 1.8 25 0Z'+
  'M7.5-3L-8-26H-13L-5.5-3ZM7.5 3L-8 26H-13L-5.5 3ZM-15-2.7L-21.5-11H-24.5L-20.5-2.6ZM-15 2.7L-21.5 11H-24.5L-20.5 2.6Z');
const ENG=new Path2D('M4.5-14.4H-2A1.7 1.7 0 0 0-2-11H4.5A1.7 1.7 0 0 0 4.5-14.4ZM4.5 11H-2A1.7 1.7 0 0 0-2 14.4H4.5A1.7 1.7 0 0 0 4.5 11Z');
const FIN=new Path2D('M-17.5-.9H-23.6V.9H-17.5Z');
const COCKPIT=new Path2D('M22.2-1.6L20-1.95V1.95L22.2 1.6C22.9 1.1 22.9-1.1 22.2-1.6Z');
const HEAD=new Path2D('M13.5 0C13.5-2.3 9.3-3.6 2-3.6H-12.6A1 1 0 0 0-13.6-2.6V2.6A1 1 0 0 0-12.6 3.6H2C9.3 3.6 13.5 2.3 13.5 0Z');
const CAR=new Path2D('M-13.6-2.6A1 1 0 0 1-12.6-3.6H12.6A1 1 0 0 1 13.6-2.6V2.6A1 1 0 0 1 12.6 3.6H-12.6A1 1 0 0 1-13.6 2.6Z');
const SCREEN=new Path2D('M12-.95C11.6-2 9.9-2.7 7.6-3V3C9.9 2.7 11.6 2 12 .95Z');
const STRIPE_HEAD=new Path2D('M-12.6-.55H6.5V.55H-12.6Z'),STRIPE_CAR=new Path2D('M-12.6-.55H12.6V.55H-12.6Z');

/* ---- shared location (one GPS watch for the whole app) ---- */
const Geo={pos:null,watch:null,subs:new Set(),err:null,
  start(cb){
    if(!('geolocation' in navigator)){cb&&cb('unsupported');return;}
    if(this.watch!==null){cb&&cb(null);return;}
    this.watch=navigator.geolocation.watchPosition(p=>{this.pos={lng:p.coords.longitude,lat:p.coords.latitude,acc:p.coords.accuracy};this.err=null;this.subs.forEach(f=>f());},
      e=>{this.err=e.code===1?'denied':'unavailable';this.subs.forEach(f=>f());},{enableHighAccuracy:true,maximumAge:5000,timeout:20000});
    cb&&cb(null);
  },
  stop(){if(this.watch!==null)navigator.geolocation.clearWatch(this.watch);this.watch=null;this.pos=null;this.subs.forEach(f=>f());}
};
window.TripGeo=Geo;

window.CityMap=class CityMap{
  constructor(root,city,toast){
    this.city=city;this.toast=toast;this.root=root;
    root.innerHTML=`<div class="map"><canvas role="img" aria-label="${esc(UI.t(UI.mapAria,{name:city.name}))}"></canvas>
      <div class="loading">${esc(UI.loading)}</div><div class="pins"></div>
      <div class="views">${city.labels.map(([v,l],i)=>`<button data-v="${v}" class="${i?'':'on'}">${esc(l)}</button>`).join('')}</div>
      <div class="ctrl"><button class="zin" aria-label="${esc(UI.zin)}">+</button><button class="zout" aria-label="${esc(UI.zout)}">−</button><button class="loc" aria-label="${esc(UI.loc)}" title="${esc(UI.loc)}">${LOC}</button></div>
      <div class="scale"></div><div class="card" hidden></div></div>
      <div class="below"><div><h2>${esc(city.legendTitle)}</h2><ul class="legend"></ul></div>
      <div><h2>${esc(UI.onMap)}</h2><ul class="stops">${city.places.map((p,i)=>`<li><button data-i="${i}" class="${p.hotel?'h':''}">${esc(p.n)}<span>${esc(p.hotel?UI.hotel:(p.k.split(' · ')[1]||p.k))}</span></button></li>`).join('')}</ul>
      <p class="note">${city.note}</p></div></div>`;
    const q=s=>root.querySelector(s);
    this.mapEl=q('.map');this.cv=q('canvas');this.ctx=this.cv.getContext('2d');this.card=q('.card');this.pinsEl=q('.pins');this.viewsEl=q('.views');this.scaleEl=q('.scale');this.loadingEl=q('.loading');this.legendEl=q('.legend');
    this.W=0;this.H=0;this.dpr=1;this.T=d3.zoomIdentity;this.proj=d3.geoMercator();this.geo=null;this.P=null;this.mpu=1;this.view='all';this.active=null;this.locked=false;this.raf=0;
    this.reveal=1;this.intro=false;this.visible=false;this.followed=false;
    this.places=city.places.map(p=>Object.assign({},p));
    setTimeout(()=>Sat.load(),1500);
    this.places.forEach((p,i)=>{const b=document.createElement('button');b.className='pin'+(p.hotel?' hotel':'');b.innerHTML=p.hotel?PIN('#e5372f','#fff'):PIN('#fff','#10183a');b.setAttribute('aria-label',p.n);b.dataset.i=i;this.pinsEl.appendChild(b);p.el=b;});
    this.me=document.createElement('div');this.me.className='me';this.me.hidden=true;this.pinsEl.appendChild(this.me);
    const xs=this.places.map(p=>p.lng),ys=this.places.map(p=>p.lat);
    this.allB=[[Math.min(...xs)-.012,Math.min(...ys)-.01],[Math.max(...xs)+.012,Math.max(...ys)+.008]];
    this.views=Object.assign({},city.views,{all:this.allB});
    this.sel=d3.select(this.cv);
    this.zoom=d3.zoom().scaleExtent([.3,60]).on('zoom',e=>{this.T=e.transform;this.queue();});
    this.sel.call(this.zoom).on('dblclick.zoom',null);
    this.bind();
    this.ro=new ResizeObserver(()=>{if(this.visible)this.resize();});
    this.ro.observe(this.mapEl);
    Geo.subs.add(()=>this.onGeo());
    this.dataPromise=loadData(city).then(g=>{this.geo=g;this.legend(g.metro);if(this.visible){this.setup();this.queue();}this.loadingEl.hidden=true;})
      .catch(()=>{this.failed=true;this.loadingEl.textContent=UI.mapFail;});
  }
  resize(){ // keep the same centre and scale when the window changes size or the phone rotates
    const w=this.mapEl.clientWidth,h=this.mapEl.clientHeight;if(!w||!h||(w===this.W&&h===this.H))return;
    if(!this.W){this.setup();this.fit(this.view,0);this.queue();return;}
    const c=this.proj.invert([this.T.invertX(this.W/2),this.T.invertY(this.H/2)]),mpp=this.mpu/this.T.k;
    this.setup();const [x,y]=this.proj(c),k=this.mpu/mpp;
    this.sel.call(this.zoom.transform,d3.zoomIdentity.translate(this.W/2,this.H/2).scale(k).translate(-x,-y));this.queue();
  }
  queue(){if(!this.raf)this.raf=requestAnimationFrame(()=>this.render());}
  decode(f,o,cb){const pr=this.proj;let x=f[0],y=f[1];cb(pr([o[0]+x/1e5,o[1]+y/1e5]),true);for(let i=2;i<f.length;i+=2){x+=f[i];y+=f[i+1];cb(pr([o[0]+x/1e5,o[1]+y/1e5]),false);}}
  polyPath(list,o){const p=new Path2D();for(const poly of list)for(const ring of poly){this.decode(ring,o,(q,first)=>first?p.moveTo(q[0],q[1]):p.lineTo(q[0],q[1]));p.closePath();}return p;}
  linePath(list,o){const p=new Path2D();for(const l of list)this.decode(l,o,(q,first)=>first?p.moveTo(q[0],q[1]):p.lineTo(q[0],q[1]));return p;}
  setup(){
    const W=this.W=this.mapEl.clientWidth,H=this.H=this.mapEl.clientHeight;if(!W||!H)return;
    this.dpr=Math.min(2,window.devicePixelRatio||1);this.cv.width=Math.round(W*this.dpr);this.cv.height=Math.round(H*this.dpr);
    const [[a,b],[c,d]]=this.allB;
    this.proj=d3.geoMercator().fitExtent([[24,64],[W-24,H-24]],{type:'MultiPoint',coordinates:[[a,b],[c,d]]});
    const m0=this.proj.invert([W/2,H/2]),m1=this.proj.invert([W/2+100,H/2]);this.mpu=d3.geoDistance(m0,m1)*6371008/100;
    this.places.forEach(p=>{[p.x,p.y]=this.proj([p.lng,p.lat]);});
    const g=this.geo;
    if(g){const bb=g.bbox,a1=this.proj([bb[0],bb[3]]),c1=this.proj([bb[2],bb[1]]);
      this.zoom.translateExtent([[a1[0],a1[1]],[c1[0],c1[1]]]).scaleExtent([Math.max(W/(c1[0]-a1[0]),H/(c1[1]-a1[1]))*1.001,60*this.mpu/REF]);
      if(this.P&&this.pkey===W+'x'+H)return; // paths already built for this size
      this.pkey=W+'x'+H;
      const o=g.o;
      this.P={land:this.polyPath(g.land,o),water:this.polyPath(g.water,o),green:this.polyPath(g.green,o),rivers:this.linePath(g.rivers,o),
        r1:this.linePath(g.r1,o),r2:this.linePath(g.r2,o),r3:this.linePath(g.r3,o),r4:this.linePath(g.r4,o),built:this.linePath(g.r3.concat(g.r4),o),
        metro:g.metro.map(m=>({c:m.color,t:/^T/.test(m.ref),p:this.linePath(m.g,o)})),
        shared:(g.shared||[]).map(s=>({a:s.a,b:s.b,p:this.linePath(s.g,o)})),
        st:g.stations.map(s=>this.proj([o[0]+s[0]/1e5,o[1]+s[1]/1e5]))};
    }
  }
  fitTransform(name){
    const [[a,b],[c,d]]=this.views[name],p0=this.proj([a,d]),p1=this.proj([c,b]),W=this.W,H=this.H;
    const top=this.viewsEl.offsetHeight+30;
    // zoom in a little if that keeps the edge of the street data off screen (tall phone screens); not if pins would be cut off
    const k0=Math.min((W-48)/(p1[0]-p0[0]),(H-top-40)/(p1[1]-p0[1])),kMin=this.geo?this.zoom.scaleExtent()[0]:0,k=kMin>k0&&kMin<=k0*1.2?kMin:k0;
    const cx=(p0[0]+p1[0])/2,cy=(p0[1]+p1[1])/2;
    return{t:d3.zoomIdentity.translate(W/2,(H+top-16)/2).scale(k).translate(-cx,-cy),k,cx,cy,top};
  }
  fit(name,dur,from){
    this.view=name;this.viewsEl.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===name));
    const W=this.W,H=this.H,{t,k,cx,cy,top}=this.fitTransform(name);
    if(from)this.sel.call(this.zoom.transform,d3.zoomIdentity.translate(W/2,(H+top-16)/2).scale(Math.max(k*from,this.zoom.scaleExtent()[0])).translate(-cx,-cy));
    return (dur?this.sel.transition().duration(dur).ease(d3.easeCubicInOut):this.sel).call(this.zoom.transform,t);
  }
  /* page shown: size the canvas, and the first time, play the entrance (zoom in, lines spread from the hotel, pins drop) */
  show(){
    this.visible=true;
    if(this.intro){this.resize();this.queue();this.onGeo();return;}
    // the entrance waits for the street data, so the zoom never shows the edge of the map
    if(!this.geo&&!this.failed){this.dataPromise.then(()=>{if(this.visible&&!this.intro)this.show();});this.setup();this.fit('all',0);this.places.forEach(p=>p.el.style.opacity=0);this.queue();return;}
    this.places.forEach(p=>p.el.style.opacity='');
    this.setup();
    {
      this.intro=true;
      if(reduce()){this.fit('all',0);this.queue();return;}
      this.fit('all',1400,.35);
      this.reveal=0;const t0=performance.now(),tick=now=>{this.reveal=Math.min(1,(now-t0)/1500);this.queue();if(this.reveal<1)requestAnimationFrame(tick);};requestAnimationFrame(tick);
      this.places.forEach((p,i)=>{p.el.classList.remove('drop');void p.el.offsetWidth;p.el.style.animationDelay=(500+i*45)+'ms';p.el.classList.add('drop');p.el.addEventListener('animationend',()=>{p.el.classList.remove('drop');p.el.style.animationDelay='';},{once:true});});
    }
    this.queue();this.onGeo();
  }
  hide(){this.visible=false;this.locked=false;this.hideCard();}
  drawBase(){
    const ctx=this.ctx,T=this.T,P=this.P,sk=this.styleK||T.k,k=sk*REF/this.mpu,u=1/sk,mpu=this.mpu,d=this.dpr;
    ctx.setTransform(d*T.k,0,0,d*T.k,d*T.x,d*T.y);
    ctx.fillStyle=C.land;ctx.fill(P.land,'evenodd');
    ctx.save();ctx.clip(P.land,'evenodd');ctx.lineCap='round';ctx.lineJoin='round';
    ctx.strokeStyle=C.urban;ctx.globalAlpha=.9;ctx.lineWidth=Math.max(70/mpu,1.4*u);ctx.stroke(P.built);ctx.globalAlpha=1;
    ctx.fillStyle=C.green;ctx.fill(P.green,'evenodd');
    ctx.fillStyle=C.water;ctx.fill(P.water,'evenodd');
    ctx.strokeStyle=C.water;ctx.lineWidth=Math.max(22/mpu,.8*u);ctx.stroke(P.rivers);
    const a4=ramp(k,1.6,3.2);if(a4>0){ctx.globalAlpha=a4;ctx.strokeStyle=C.r4;ctx.lineWidth=Math.min(2.2,.25+.2*k)*u;ctx.stroke(P.r4);}
    const a3=ramp(k,.9,1.8);if(a3>0){ctx.globalAlpha=a3;ctx.strokeStyle=C.r3;ctx.lineWidth=Math.min(2.6,.35+.22*k)*u;ctx.stroke(P.r3);}
    ctx.globalAlpha=1;ctx.strokeStyle=C.r2;ctx.lineWidth=Math.min(3.4,.6+.28*k)*u;ctx.stroke(P.r2);
    ctx.strokeStyle=C.r1;ctx.lineWidth=Math.min(4.4,.9+.34*k)*u;ctx.stroke(P.r1);
    ctx.restore();
  }
  drawMetro(){
    const ctx=this.ctx,T=this.T,P=this.P,sk=this.styleK||T.k,k=sk*REF/this.mpu,u=1/sk,d=this.dpr,lw=Math.max(2.2,Math.min(5,1.6+k*.38));
    ctx.save();
    if(this.reveal<1){ // entrance: the network spreads outwards from the hotel
      const h=this.places.find(p=>p.hotel)||this.places[0],hx=T.applyX(h.x),hy=T.applyY(h.y),R=Math.hypot(this.W,this.H)*1.1*d3.easeCubicOut(this.reveal);
      ctx.setTransform(d,0,0,d,0,0);ctx.beginPath();ctx.arc(hx,hy,Math.max(1,R),0,7);ctx.clip();
    }
    ctx.setTransform(d*T.k,0,0,d*T.k,d*T.x,d*T.y);ctx.lineCap='round';ctx.lineJoin='round';
    for(const m of P.metro){ctx.strokeStyle=m.c;ctx.lineWidth=(m.t?lw*.6:lw)*u;ctx.stroke(m.p);}
    for(const s of P.shared){ctx.strokeStyle=s.a;ctx.lineWidth=lw*1.25*u;ctx.stroke(s.p);ctx.strokeStyle=s.b;ctx.lineWidth=lw*.5*u;ctx.stroke(s.p);}
    if(k>=2.6){ctx.setTransform(d,0,0,d,0,0);ctx.fillStyle='#eef1f8';const r=lw*.42*T.k/sk;ctx.beginPath();
      for(const s of P.st){const x=T.applyX(s[0]),y=T.applyY(s[1]);if(x<-10||y<-10||x>this.W+10||y>this.H+10)continue;ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,7);}ctx.fill();}
    ctx.restore();
  }
  drawMe(){
    const pos=Geo.pos;if(!pos||!this.inside(pos)){this.me.hidden=true;return;}
    const [x0,y0]=this.proj([pos.lng,pos.lat]),x=this.T.applyX(x0),y=this.T.applyY(y0);
    this.me.hidden=false;this.me.style.left=x+'px';this.me.style.top=y+'px';
    const r=pos.acc/(this.mpu/this.T.k);if(r>12){const c=this.ctx,d=this.dpr;c.setTransform(d,0,0,d,0,0);c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='rgba(10,132,255,.13)';c.fill();c.strokeStyle='rgba(10,132,255,.45)';c.lineWidth=1;c.stroke();}
  }
  inside(p){const b=this.geo?this.geo.bbox:[this.allB[0][0],this.allB[0][1],this.allB[1][0],this.allB[1][1]];return p.lng>=b[0]&&p.lng<=b[2]&&p.lat>=b[1]&&p.lat<=b[3];}
  drawScale(){
    const T=this.T,W=this.W,H=this.H,a=this.proj.invert([T.invertX(W/2),T.invertY(H/2)]),b=this.proj.invert([T.invertX(W/2+100),T.invertY(H/2)]);
    const mpp=d3.geoDistance(a,b)*6371008/100,n=[20,50,100,200,500,1000,2000,5000,10000,20000].filter(v=>v/mpp<=120).pop()||20;
    this.scaleEl.innerHTML=`${n>=1000?n/1000+' km':n+' m'}<i style="width:${(n/mpp).toFixed(1)}px"></i>`;
  }
  render(){
    this.raf=0;if(!this.W)return;const ctx=this.ctx;
    ctx.setTransform(this.dpr,0,0,this.dpr,0,0);ctx.fillStyle=C.water;ctx.fillRect(0,0,this.W,this.H);
    if(this.P){this.drawBase();this.drawMetro();}
    this.drawMe();this.drawScale();
    const T=this.T;for(const p of this.places){p.el.style.left=T.applyX(p.x)+'px';p.el.style.top=T.applyY(p.y)+'px';}
    this.placeCard();
  }
  placeCard(){
    if(!this.active)return;const p=this.active,x=this.T.applyX(p.x),y=this.T.applyY(p.y),card=this.card;
    const cw=card.offsetWidth,ch=card.offsetHeight,W=this.W,H=this.H;
    const left=Math.min(Math.max(x-cw/2,12),W-cw-12),above=y-44-ch,below=y+10;
    const top=above>=56?above:below+ch<=H-8?below:above>=8?above:Math.min(below,H-ch-8);
    card.style.left=left+'px';card.style.top=top+'px';
  }
  revealPin(p){ // a tall card on a small screen can cover its own pin: slide the map so the pin sits under the card
    const y=this.T.applyY(p.y),ch=this.card.offsetHeight,t=parseFloat(this.card.style.top);
    if(t+ch<=y-40||t>=y)return;const want=ch+56;if(want>this.H-8)return;
    this.sel.transition().duration(350).call(this.zoom.translateBy,0,(want-y)/this.T.k);
  }
  showCard(p){
    this.active=p;this.places.forEach(q=>q.el.classList.toggle('on',q===p));
    const P=window.TripPhotos,ph=!!(P&&p.w&&P.peek(p.w)!==null);
    // its Wikipedia article: in the reader's language when there is one, otherwise in English or Chinese (said in the link)
    const wk=p.wk?`<a class="wk" href="${esc(p.wk[0])}" target="_blank" rel="noopener">${esc(UI.wiki+(window.TRIP_LANG==='fr'?'\u00a0: ':': ')+p.wk[1])}${esc((UI.inLang||{})[p.wk[2]]||'')}<span aria-hidden="true"> ↗</span></a>`:'';
    this.card.innerHTML=`${ph?'<div class="ph"></div>':''}<div class="tx"><h3>${esc(p.n)}</h3><div class="k">${esc(p.k)}</div><p>${esc(p.d)}</p>${wk}</div>`;
    this.card.classList.toggle('hasph',ph);this.card.hidden=false;this.placeCard();
    if(ph){const box=this.card.querySelector('.ph');
      P.fill(box,p.w,false,()=>{if(this.active!==p)return;if(box.classList.contains('none')){box.remove();this.card.classList.remove('hasph');}this.placeCard();});}
  }
  hideSoon(){clearTimeout(this.hideT);this.hideT=setTimeout(()=>this.hideCard(),260);} // time to move the mouse onto the card and its link
  hideCard(){clearTimeout(this.hideT);if(this.locked)return;this.active=null;this.card.hidden=true;this.places.forEach(q=>q.el.classList.remove('on'));}
  focusPlace(i){ // used by the stop list and the guide's "show on map" buttons
    const p=this.places[i];if(!p)return;
    const go=()=>{const k=Math.max(this.T.k,6*this.mpu/REF),t=d3.zoomIdentity.translate(this.W/2,this.H/2+60).scale(k).translate(-p.x,-p.y);
      this.locked=false;this.hideCard();this.viewsEl.querySelectorAll('button').forEach(x=>x.classList.remove('on'));
      this.sel.transition().duration(reduce()?0:800).ease(d3.easeCubicInOut).call(this.zoom.transform,t).on('end',()=>{this.showCard(p);this.locked=true;});};
    if(this.W)go();else requestAnimationFrame(go);
  }
  legend(metro){
    const groups=this.city.legend(metro),li=x=>`<li><b style="background:${x.c}"></b>${esc(x.l)}</li>`;
    this.legendEl.innerHTML=groups.filter(g=>g.items.length).map(g=>`<h3>${esc(g.title)}</h3>${g.items.map(li).join('')}`).join('')+(this.city.legendNote?`<p class="lnote">${esc(this.city.legendNote)}</p>`:'');
  }
  onGeo(){
    const b=this.root.querySelector('.loc');b.classList.toggle('on',Geo.watch!==null);
    if(!this.visible)return;
    if(Geo.err==='denied'){this.toast(UI.locOff);Geo.stop();return;}
    if(Geo.pos&&!this.followed&&Geo.watch!==null){
      this.followed=true;
      if(this.inside(Geo.pos)){const [x,y]=this.proj([Geo.pos.lng,Geo.pos.lat]),k=Math.max(this.T.k,4*this.mpu/REF);
        this.sel.transition().duration(800).call(this.zoom.transform,d3.zoomIdentity.translate(this.W/2,this.H/2).scale(k).translate(-x,-y));}
      else{const c=this.places.find(p=>p.hotel)||this.places[0],km=d3.geoDistance([Geo.pos.lng,Geo.pos.lat],[c.lng,c.lat])*6371;
        this.toast(UI.t(UI.far,{km:km<100?Math.round(km):Math.round(km/10)*10,name:this.city.name}));}
    }
    this.queue();
  }

  /* Draw this city's streets and metro into another canvas (W x H css px at pixel ratio d) at transform T, styled as
     if seen at zoom styleK (so a picture of the whole map matches the view it is blended with).
     The map's rectangle is feathered at its edges (feather px), so it melts into the satellite image around it. */
  paintAt(ctx,T,W,H,feather,styleK,d){
    if(!this.P||!this.geo)return false;
    const keep=[this.ctx,this.T,this.reveal,this.dpr,this.W,this.H,this.styleK];
    Object.assign(this,{ctx,T,reveal:1,dpr:d,W,H,styleK});
    ctx.setTransform(d,0,0,d,0,0);ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,W,H);
    const bb=this.geo.bbox,a=this.proj([bb[0],bb[3]]),c=this.proj([bb[2],bb[1]]),x0=T.applyX(a[0]),y0=T.applyY(a[1]),x1=T.applyX(c[0]),y1=T.applyY(c[1]);
    ctx.fillStyle=C.water;ctx.fillRect(x0,y0,x1-x0,y1-y0);
    try{this.drawBase();this.drawMetro();}finally{[this.ctx,this.T,this.reveal,this.dpr,this.W,this.H,this.styleK]=keep;}
    if(feather>.5){ctx.setTransform(d,0,0,d,0,0);ctx.globalCompositeOperation='destination-in';
      for(const [p,q] of [[x0,x1],[y0,y1]]){const F=Math.min(feather,(q-p)*.3)/(q-p),g=p===x0?ctx.createLinearGradient(x0,0,x1,0):ctx.createLinearGradient(0,y0,0,y1);
        g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(F,'#000');g.addColorStop(1-F,'#000');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
      ctx.globalCompositeOperation='source-over';}
    return true;
  }

  /* Arriving from another city: a "Google Earth" journey. The street map you leave fades into satellite
     imagery as the camera rises, a train (or, leaving Shanghai, a plane) travels between the hotels, and
     the new city's street map takes over as the camera comes down. It is only an animation: the city maps
     themselves still can't be zoomed out beyond their own area. */
  flyFrom(from,onDone){
    Sat.load();
    const W=this.mapEl.clientWidth,H=this.mapEl.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1);
    this.visible=true;this.locked=false;this.hideCard();
    this.setup();if(!this.intro)this.view='all';
    const target=this.intro?{t:this.T}:this.fitTransform('all');
    this.sel.call(this.zoom.transform,target.t);this.viewsEl.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===this.view));
    // camera = [x, y, w]: centre in Mercator radians (y up) and view width in radians
    const camOf=(m,T)=>{const k=m.proj.scale(),[tx,ty]=m.proj.translate(),s=T.k*k;return[(T.invertX(m.W/2)-tx)/k,-(T.invertY(m.H/2)-ty)/k,m.W/s];};
    const Tof=(m,x,y,s)=>{const k=m.proj.scale(),[tx,ty]=m.proj.translate(),K=s/k;return d3.zoomIdentity.translate(W/2-x*s-K*tx,H/2+y*s-K*ty).scale(K);};
    const [x0,y0,w0]=camOf(from,from.T);let x1,y1,w1,zi,dur,wMax;
    const merc=(lng,lat)=>[lng*Math.PI/180,Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))];
    const CS=TRIP.cities,iA=CS.findIndex(c=>c.id===from.city.id),iB=CS.findIndex(c=>c.id===this.city.id);
    const stops=CS.map(c=>{const h=c.places.find(p=>p.hotel)||c.places[0];return merc(h.lng,h.lat);});
    // Ulysse goes Hong Kong → Shenzhen → Guangzhou → Shanghai by train and flies home from Shanghai,
    // so leaving Shanghai (the last city) is a flight; everything else is a train along the route.
    const plane=iA===CS.length-1;
    let pts=[];
    if(plane){const A=stops[iA],B=stops[iB],dx=B[0]-A[0],dy=B[1]-A[1],cp=[(A[0]+B[0])/2-dy*.16,(A[1]+B[1])/2+dx*.16];
      for(let i=0;i<=60;i++){const t=i/60,u=1-t;pts.push([u*u*A[0]+2*u*t*cp[0]+t*t*B[0],u*u*A[1]+2*u*t*cp[1]+t*t*B[1]]);}}
    else{const st=iB>iA?1:-1;for(let i=iA;i!==iB+st;i+=st)pts.push(stops[i]);}
    const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
    const L=cum[cum.length-1]||1e-9;
    const at=d=>{d=Math.max(0,Math.min(L,d));let i=1;while(i<cum.length-1&&cum[i]<d)i++;const a=pts[i-1],b=pts[i],t=(d-cum[i-1])/((cum[i]-cum[i-1])||1e-9);
      return{x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,ang:Math.atan2(-(b[1]-a[1]),b[0]-a[0])};};
    const PA=pts[0],PB=pts[pts.length-1];
    // the camera's path. It ends where the map really settles (this.T, kept inside the map's edges once its data is in)
    const plan=()=>{[x1,y1,w1]=camOf(this,this.geo?this.T:target.t);
      zi=d3.interpolateZoom.rho(2)([x0,y0,w0],[x1,y1,w1]); // rho 2: rise high enough to see both cities
      dur=Math.max(2600,Math.min(5000,zi.duration*.7));wMax=0;for(let i=0;i<=40;i++)wMax=Math.max(wMax,zi(i/40)[2]);};
    plan();
    // canvases: the flight on screen, and one scratch canvas per street map
    const mk=()=>{const c=document.createElement('canvas');c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);return c;};
    const cv=mk();cv.className='flight';this.mapEl.appendChild(cv);const ctx=cv.getContext('2d');
    /* The street maps travel as pictures, so each frame only moves images around (smooth on phones too):
       V = exactly what the screen shows at the start (old city) or end (new city); B = the whole map rectangle,
       feathered, styled like V, under it. Pictures: {img, T (map transform it was drawn at), d (pixel ratio)} */
    const Bmax=Math.min(2600,Math.round(2.4*Math.max(W,H)*dpr));
    const pictureB=(m,styleK)=>{const bb=m.geo.bbox,a=m.proj([bb[0],bb[3]]),c=m.proj([bb[2],bb[1]]),k=Bmax/Math.max(c[0]-a[0],c[1]-a[1]);
      const bw=Math.max(1,Math.ceil((c[0]-a[0])*k)),bh=Math.max(1,Math.ceil((c[1]-a[1])*k)),img=document.createElement('canvas');img.width=bw;img.height=bh;
      const T=d3.zoomIdentity.scale(k).translate(-a[0],-a[1]);
      return m.paintAt(img.getContext('2d'),T,bw,bh,Math.max(bw,bh)*.07,styleK,1)?{img,T,d:1}:null;};
    const pictureV=m=>{const img=document.createElement('canvas');img.width=m.cv.width;img.height=m.cv.height;img.getContext('2d').drawImage(m.cv,0,0);return{img,T:m.T,d:m.dpr};};
    const put=(L,Tc,alpha)=>{if(!L||alpha<=.003)return;const sc=Tc.k/L.T.k,q=dpr*sc/L.d;
      ctx.setTransform(q,0,0,q,dpr*(Tc.x-L.T.x*sc),dpr*(Tc.y-L.T.y*sc));ctx.globalAlpha=alpha;ctx.drawImage(L.img,0,0);};
    const pics={V0:from.geo?pictureV(from):null,B0:from.geo?pictureB(from,from.T.k):null,V1:null,B1:null};
    const land=regionLand();
    const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
    let dataOk=!!this.geo;
    this.places.forEach(p=>p.el.style.opacity=0);this.me.hidden=true;
    const ease=d3.easeCubicInOut;
    let raf=0,done=false,landed=false,hold=null,t0=null;
    const draw=u=>{
      const e=ease(u),[zx,zy,w]=zi(e),s=W/w;
      const dcx=x1-x0,dcy=y1-y0,dd=dcx*dcx+dcy*dcy,f=dd>1e-14?Math.max(0,Math.min(1,((zx-x0)*dcx+(zy-y0)*dcy)/dd)):e;
      const V=at(f*L),cx=V.x+(1-f)*(x0-PA[0])+f*(x1-PB[0]),cy=V.y+(1-f)*(y0-PA[1])+f*(y1-PB[1]);
      const X=p=>W/2+(p[0]-cx)*s,Y=p=>H/2-(p[1]-cy)*s;
      // 1. the ground. Low down: a plain map of the coast in the street maps' own colours, so the city maps melt into it.
      //    Higher up, where NASA's imagery (about 500 m a pixel) is sharp enough, the satellite view takes over.
      const need=Math.ceil(Math.log2(2*Math.PI*s*dpr/256)),vx0=cx-W/2/s,vx1=cx+W/2/s,vy0=cy-H/2/s,vy1=cy+H/2/s;
      const use=Sat.imgs.filter(t=>t.im.complete&&t.im.naturalWidth&&!(t.z>need&&t.z>4)&&!(t.x1<vx0||t.x0>vx1||t.y0<vy0||t.y1>vy1));
      let j=0;use.forEach((t,i)=>{if(t.x0<=vx0&&t.x1>=vx1&&t.y0>=vy1&&t.y1<=vy0)j=i;}); // skip coarser images hidden under one that fills the screen
      const zTop=use.length?use[use.length-1].z:4,up=2*Math.PI*s/256/Math.pow(2,zTop); // screen px per satellite px
      const satA=use.length?1-smooth(2.4,4.4,up):0;
      ctx.globalAlpha=1;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=C.water;ctx.fillRect(0,0,W,H);
      ctx.setTransform(dpr*s,0,0,dpr*s,dpr*(W/2-cx*s),dpr*(H/2+cy*s));
      if(satA<.999){ctx.fillStyle=C.land;ctx.fill(land,'evenodd');}
      if(satA>.003){ctx.globalAlpha=satA;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
        for(const t of use.slice(j))ctx.drawImage(t.im,t.x0,-t.y0,t.x1-t.x0,t.y0-t.y1);
        ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=satA; // a vignette for depth while up high
        const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.hypot(W,H)*.62);vg.addColorStop(0,'rgba(4,8,22,0)');vg.addColorStop(1,'rgba(4,8,22,.5)');
        ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);}
      ctx.globalAlpha=1;ctx.setTransform(dpr,0,0,dpr,0,0);
      // 2. the street maps, fading out as you rise and in as you come down
      // the street maps stay while the satellite image would look soft (each of its pixels stretched over 4+ screen
      // pixels) and give way to the plain coast map, then the satellite, as you rise; the city you leave fades out over the journey, the one you reach fades in
      const alt=smooth(3.8,6.5,up),a0=alt*(1-smooth(.45,.9,u)),a1=dataOk?alt*smooth(.1,.55,u):0;
      if(a1>.003){const T1=Tof(this,cx,cy,s);put(pics.B1,T1,a1);put(pics.V1,T1,a1*(1-smooth(1.1,1.8,w/w1)));}
      if(a0>.003){const T0=Tof(from,cx,cy,s);put(pics.B0,T0,a0);put(pics.V0,T0,a0*(1-smooth(1.1,1.8,w/w0)));}
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.globalAlpha=1;
      // 3. the route, the cities and the train or plane, visible while you're up high
      const ra=Math.min(1-a0,1-a1)*smooth(0,.08,u)*(1-smooth(.9,1,u));
      if(ra>.01){
        ctx.lineCap='round';ctx.lineJoin='round';
        const line=(list)=>{ctx.beginPath();list.forEach((p,i)=>i?ctx.lineTo(X(p),Y(p)):ctx.moveTo(X(p),Y(p)));};
        // the railway, Hong Kong → Shanghai: a dark bed with white sleepers
        ctx.globalAlpha=ra*(plane?.55:.9);line(stops);ctx.strokeStyle='rgba(6,10,26,.85)';ctx.lineWidth=5.5;ctx.stroke();
        ctx.strokeStyle='#f3f5fb';ctx.lineWidth=2.2;ctx.setLineDash([7,6]);ctx.stroke();ctx.setLineDash([]);
        if(plane){ctx.globalAlpha=ra;line(pts);ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=2;ctx.setLineDash([1,7]);ctx.lineWidth=2.6;ctx.stroke();ctx.setLineDash([]);}
        stops.forEach((p,i)=>{ctx.globalAlpha=ra;ctx.beginPath();ctx.arc(X(p),Y(p),i===iB?6:4.2,0,7);ctx.fillStyle=i===iB?'#ffde00':'#fff';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='rgba(6,10,26,.9)';ctx.stroke();});
      }
      const va=smooth(.01,.09,u)*(1-smooth(.9,.985,u));
      if(va>.01){
        const alt=wMax>w1?Math.max(0,Math.min(1,(w-Math.min(w0,w1))/(wMax-Math.min(w0,w1)))):0;
        if(plane){const sc=.78+.42*alt,px=X([V.x,V.y]),py=Y([V.x,V.y]);
          ctx.save();ctx.globalAlpha=va*.32;ctx.translate(px+4+18*alt,py+6+24*alt);ctx.rotate(V.ang);ctx.scale(sc*.92,sc*.92);ctx.fillStyle='#000';ctx.fill(PLANE);ctx.fill(ENG);ctx.restore();
          ctx.save();ctx.globalAlpha=va;ctx.translate(px,py);ctx.rotate(V.ang);ctx.scale(sc,sc);
          ctx.fillStyle='#f5f7fc';ctx.fill(PLANE);ctx.lineWidth=.7;ctx.strokeStyle='rgba(20,30,70,.45)';ctx.stroke(PLANE);
          ctx.fillStyle='#c5cde0';ctx.fill(ENG);ctx.fillStyle='#de2910';ctx.fill(FIN);ctx.fillStyle='#22305e';ctx.fill(COCKPIT);ctx.restore();}
        else{const TS=1.3,gap=29*TS/s;
          for(let i=2;i>=0;i--){const d=f*L-i*gap;if(d<0)continue;const c=at(d),px=X([c.x,c.y]),py=Y([c.x,c.y]),ca=va*smooth(0,gap*.6,d)**(i?1:0);
            const body=i===1?CAR:HEAD,rot=c.ang+(i===2?Math.PI:0);
            ctx.save();ctx.globalAlpha=ca*.3;ctx.translate(px+2,py+3);ctx.rotate(rot);ctx.scale(TS,TS);ctx.fillStyle='#000';ctx.fill(body);ctx.restore();
            ctx.save();ctx.globalAlpha=ca;ctx.translate(px,py);ctx.rotate(rot);ctx.scale(TS,TS);ctx.fillStyle='#f5f7fc';ctx.fill(body);ctx.lineWidth=.7;ctx.strokeStyle='rgba(20,30,70,.5)';ctx.stroke(body);
            ctx.fillStyle='#de2910';ctx.fill(i===1?STRIPE_CAR:STRIPE_HEAD);if(i!==1){ctx.fillStyle='#22305e';ctx.fill(SCREEN);}ctx.restore();}}
        ctx.globalAlpha=1;
      }
      return a1;
    };
    let n=0;
    const frame=now=>{
      if(done)return;
      // the first frames hold still (they look exactly like the map you left) while the new city's pictures are drawn,
      // one per frame; the clock starts after, so the journey itself never stutters
      n++;if(this.geo&&!dataOk&&(t0===null||(now-t0)/dur<.6))dataOk=true;
      if(dataOk&&!pics.V1&&n>=2){this.setup();this.sel.call(this.zoom.transform,target.t);this.render();pics.V1=pictureV(this);if(t0===null)plan();}
      else if(dataOk&&!pics.B1&&n>=3)pics.B1=pictureB(this,this.T.k);
      if(t0===null&&(n>=4||!dataOk&&n>=2))t0=now;
      const u=t0===null?0:Math.min(1,(now-t0)/dur);
      draw(u);
      if(u<1){raf=requestAnimationFrame(frame);return;}
      if(!landed){landed=true;
        // landed: wait for the street data if needed (only the first visit), then hand over to the real map
        this.dataPromise.then(()=>{if(done)return;this.setup();this.sel.call(this.zoom.transform,target.t);this.render();
          if(!dataOk){cv.style.transition='opacity .4s ease';requestAnimationFrame(()=>cv.style.opacity=0);hold=setTimeout(finish,420);}else finish();
          this.places.forEach((p,i)=>{p.el.style.opacity='';p.el.classList.remove('drop');void p.el.offsetWidth;p.el.style.animationDelay=(i*30)+'ms';p.el.classList.add('drop');
            p.el.addEventListener('animationend',()=>{p.el.classList.remove('drop');p.el.style.animationDelay='';},{once:true});});
          this.intro=true;this.onGeo();});
      }
    };
    const finish=()=>{if(done)return;done=true;for(const k in pics)if(pics[k]){pics[k].img.width=0;pics[k]=null;}clearTimeout(hold);cancelAnimationFrame(raf);cv.remove();this.places.forEach(p=>p.el.style.opacity='');this.queue();onDone&&onDone();};
    raf=requestAnimationFrame(frame);
    return{cancel:finish};
  }
  bind(){
    const P=this.places,pe=this.pinsEl;
    pe.addEventListener('pointerover',e=>{const b=e.target.closest('.pin');if(b&&e.pointerType==='mouse'&&!this.locked){clearTimeout(this.hideT);if(this.active!==P[b.dataset.i])this.showCard(P[b.dataset.i]);}});
    pe.addEventListener('pointerout',e=>{const b=e.target.closest('.pin');if(b&&e.pointerType==='mouse')this.hideSoon();});
    this.card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')clearTimeout(this.hideT);});
    this.card.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')this.hideSoon();});
    pe.addEventListener('click',e=>{const b=e.target.closest('.pin');if(!b)return;const p=P[b.dataset.i];if(this.locked&&this.active===p){this.locked=false;this.hideCard();}else{this.locked=false;this.showCard(p);this.locked=true;this.revealPin(p);}});
    pe.addEventListener('focusin',e=>{const b=e.target.closest('.pin');if(b)this.showCard(P[b.dataset.i]);});
    this.cv.addEventListener('click',()=>{this.locked=false;this.hideCard();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&this.visible){this.locked=false;this.hideCard();}});
    this.viewsEl.addEventListener('click',e=>{const b=e.target.closest('button');if(b){this.locked=false;this.hideCard();this.fit(b.dataset.v,reduce()?0:700);}});
    this.root.querySelector('.zin').onclick=()=>this.sel.transition().duration(250).call(this.zoom.scaleBy,1.6);
    this.root.querySelector('.zout').onclick=()=>this.sel.transition().duration(250).call(this.zoom.scaleBy,1/1.6);
    this.root.querySelector('.loc').onclick=()=>{
      if(Geo.watch!==null&&Geo.pos&&this.inside(Geo.pos)){this.followed=false;this.onGeo();return;}
      if(Geo.watch!==null){Geo.stop();return;}
      if(!window.isSecureContext){this.toast(UI.needHttps);return;}
      this.followed=false;Geo.start(err=>{if(err==='unsupported')this.toast(UI.noGeo);else this.toast(UI.finding);});
    };
    this.root.querySelector('.stops').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;this.mapEl.scrollIntoView({behavior:reduce()?'auto':'smooth',block:'center'});this.focusPlace(+b.dataset.i);});
  }
};
})();
