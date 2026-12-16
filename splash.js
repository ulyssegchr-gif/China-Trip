/* Opening screen: the flag of the People's Republic of China waving like silk for two and a half seconds,
   then pulled off to the left to reveal the site. A tap, a click or a key skips straight to the pull.
   Drawn with WebGL (a full-screen shader: folds, light, sheen and weave); a plain picture if WebGL is missing;
   a still flag that fades out for people who ask for less motion. */
(function(){
  const el=document.getElementById('splash');if(!el)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('splashing','splash-red');
  scrollTo(0,0);   // the flag lies at the top of the page (not fixed: iOS draws nothing fixed under its bottom bar)
  // the browser's own bars take the flag's red while it waves, and get the site's colour back as it is pulled away
  const tc=document.querySelector('meta[name=theme-color]'),tc0=tc&&tc.content;if(tc)tc.content='#c41d0f';
  const unred=()=>{document.documentElement.classList.remove('splash-red');if(tc)tc.content=tc0;};
  const skipBtn=el.querySelector('.skip');skipBtn.textContent=window.TRIP_LANG==='en'?'Skip':'Passer';
  let revealed=false,finished=false;const onR=[],onD=[];
  window.TripSplash={active:true,onReveal(f){revealed?f():onR.push(f);},onDone(f){finished?f():onD.push(f);}};
  function reveal(){if(revealed)return;revealed=true;unred();el.classList.add('pulling');onR.forEach(f=>f());}
  function finish(){if(finished)return;finished=true;reveal();TripSplash.active=false;el.remove();document.documentElement.classList.remove('splashing');onD.forEach(f=>f());}

  const HOLD=2.5,PULL=1.5;          // seconds of waving, seconds of pulling
  let clock=0,pullAt=HOLD;          // visible time only: a tab opened in the background waits for you
  const skip=()=>{if(clock<pullAt)pullAt=Math.max(clock,.05);};
  el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();skip();});
  const onKey=e=>{if(finished)return removeEventListener('keydown',onKey);if(e.key!=='Tab')skip();};addEventListener('keydown',onKey);

  // the flag itself, drawn once into a picture: 30 x 20 units, the big star and the four small ones each pointing at it
  function flagPicture(Uw,Uh,px){
    const c=document.createElement('canvas');c.width=Math.max(2,Math.round(Uw*px));c.height=Math.max(2,Math.round(Uh*px));
    const g=c.getContext('2d');g.fillStyle='#dc1a20';g.fillRect(0,0,c.width,c.height);g.fillStyle='#ffde00';
    const star=(cx,cy,r,rot)=>{g.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5,rr=i%2?r*.382:r;g.lineTo((cx+Math.sin(a)*rr)*px,(cy-Math.cos(a)*rr)*px);}g.closePath();g.fill();};
    star(5,5,3,0);
    for(const[x,y]of[[10,2],[12,4],[12,7],[10,9]])star(x,y,1,Math.atan2(5-x,-(5-y)));
    return c;
  }
  // how the flag sits on the screen, the cloth always filling it: on a wide screen the stars at the top left as on the real flag;
  // on a phone held upright, the group of stars in the middle across, just above half height
  function layout(w,h){const wide=w>=h*1.25,s=wide?Math.max(w/30,h/20):w/15;
    return{s,Uw:(w*1.3)/s+2,Uh:(h*1.15)/s+1,ox:wide?.6:7.5-w/s/2,oy:wide?.4:5.5-.36*h/s};}

  if(reduce){
    const cv=el.querySelector('canvas'),w=el.clientWidth||innerWidth,h=el.clientHeight||innerHeight,L=layout(w,h),d=Math.min(2,devicePixelRatio||1);
    cv.width=w*d;cv.height=h*d;const g=cv.getContext('2d');g.fillStyle='#dc1a20';g.fillRect(0,0,cv.width,cv.height);g.drawImage(flagPicture(L.Uw,L.Uh,L.s*d),-L.ox*L.s*d,-L.oy*L.s*d);
    setTimeout(()=>{reveal();el.classList.add('fade');setTimeout(finish,500);},1400);return;
  }

  const cv=el.querySelector('canvas');
  const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});
  if(!gl){fallback();return;}

  const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS=`precision highp float;
uniform sampler2D tex;uniform vec2 res;uniform float s;uniform vec2 U;uniform vec2 O;uniform float t;uniform float pt;uniform float dpr;
const float PI=3.14159265;
// a fold with a rounded crest, a little fuller than a plain wave, like heavy satin
float crease(float x,float k){float c=sin(x);return -sqrt(c*c+k);}
// height of the cloth, in units of the screen's longer side: long folds running from bottom left to top right,
// slightly curved, travelling with the wind, calm near the pole (left) and fuller towards the fly (right)
float H(vec2 q,float boost){
  float L=max(res.x,res.y);vec2 n=vec2(q.x,res.y-q.y)/L;           // x right, y up
  vec2 d=normalize(vec2(1.,.5)),a=vec2(-d.y,d.x);
  float u=dot(n,d),v=dot(n,a);
  v+=.07*sin(u*2.4+t*.45)+.02*sin(u*5.1-t*.7+1.)+.10*(u-.5)*(v-.2);     // the folds bend, sway and fan out a little
  // each set of folds comes and goes along its length, so the cloth isn't evenly striped
  float e1=.6+.4*smoothstep(-.4,.8,sin(u*3.3+v*2.-t*.35)),e2=.45+.55*smoothstep(-.3,.9,sin(u*4.7-v*3.1+t*.5+2.)),e3=.35+.65*smoothstep(0.,1.,sin(u*6.1+v*4.3-t*.6+4.));
  float amp=(.75+.25*smoothstep(-.1,.9,q.x/res.x))*boost;
  float h=0.;
  h+=.60*crease(v*8.-t*1.1+.7*sin(u*2.2-t*.3),.45)*e1;
  h+=.30*crease(v*14.-u*1.6-t*1.6+1.7,.35)*e2;
  h+=.12*crease(v*22.+u*2.2-t*2.1+4.1,.3)*e3;
  h+=.6*sin(u*2.6-v*3.-t*.8)+.35*sin(v*5.5+u*1.2-t*.6+2.5);                                      // broad billow of the whole cloth
  return h*amp;
}
float ease(float x){x=clamp(x,0.,1.);return x*x*x;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
  // pulled off to the left: the pole side goes first, the fly follows a moment later
  float D=res.x*1.45;vec2 q=p;
  if(pt>=0.){for(int i=0;i<4;i++){float lag=.32*clamp(q.x/res.x,0.,1.3);q.x=p.x+D*ease((pt-lag)/1.15);}}
  float local=pt<0.?0.:clamp((pt-.32*clamp(q.x/res.x,0.,1.3))/1.15,0.,1.);
  float boost=1.+1.4*local;
  // slope of the cloth from three samples
  float e=1.5*dpr,L=max(res.x,res.y),R=L*.062;                     // R: how deep the folds are, in pixels
  float h=H(q,boost),hx=(H(q+vec2(e,0.),boost)-h)/e,hy=(H(q+vec2(0.,e),boost)-h)/e;
  vec2 g=vec2(hx,hy)*R;
  vec2 w=q+vec2(h*R*.35,h*R*.6);                                    // the folds bend the stars a little
  // the cloth ends a little past the right edge of the screen, with a soft ragged edge
  float edge=res.x*1.12+sin(w.y*.011+t*2.6)*res.x*.012+sin(w.y*.031-t*4.1)*res.x*.005;
  float inside=1.-smoothstep(edge-1.5*dpr,edge+1.5*dpr,w.x);
  vec2 uv=(w/s+O)/U;
  float y=smoothstep(.2,.6,texture2D(tex,clamp(uv,0.,1.)).g);       // 0 on the red, 1 on the stars
  // light from the top left; the viewer straight in front
  vec3 nrm=normalize(vec3(-g,1.));
  vec3 Ld=normalize(vec3(-.5,-.62,.6));
  vec3 Hv=normalize(Ld+vec3(0.,0.,1.));
  float dif=dot(nrm,Ld)-Ld.z;                                       // brighter or darker than flat cloth
  float nh=max(dot(nrm,Hv),0.);
  // twill: fine diagonal threads that glint when they face the light
  float tw=sin((p.x-p.y*.9)*(2.*PI/(3.2*dpr)))*.5+.5;
  float sheen=pow(nh,8.)*.22+pow(nh,30.)*(.5+.1*tw);              // a broad satin glow and a crisp line on each crest
  float lv=clamp(.56+dif*1.9+.05*h,0.,1.);                           // light level, 0 deep fold, 1 lit face
  // colours measured on the photo: deep crimson in the folds, vivid red, a light rosy red on the crests
  vec3 rs=vec3(.40,.02,.04),rm=vec3(.74,.05,.08),rl=vec3(.86,.15,.19),rp=vec3(.96,.38,.40);
  vec3 ys=vec3(.62,.42,.0),ym=vec3(.99,.83,.04),yl=vec3(1.,.93,.33),yp=vec3(1.,.99,.78);
  vec3 cs=mix(rs,ys,y),cm=mix(rm,ym,y),cl=mix(rl,yl,y),cp=mix(rp,yp,y);
  vec3 c=lv<.55?mix(cs,cm,smoothstep(0.,.55,lv)):mix(cm,cl,smoothstep(.55,1.,lv));
  c=mix(c,cp,clamp(sheen*.55,0.,.6));
  c*=.985+.03*tw;
  vec2 vn=p/res-.5;c*=1.-.18*dot(vn,vn);                            // a little darker towards the corners
  // the cloth casts a soft shadow on the page it uncovers
  float sh=pt<0.?0.:(1.-inside)*.42*(1.-smoothstep(0.,res.x*.09,w.x-edge));
  gl_FragColor=vec4(c*inside,inside)+vec4(0.,0.,0.,sh*(1.-inside));
}`;
  function sh(type,src){const o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o;}
  let prog;
  try{prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));}
  catch(e){fallback();return;}
  gl.useProgram(prog);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const u=n=>gl.getUniformLocation(prog,n);
  const uRes=u('res'),uS=u('s'),uU=u('U'),uT=u('t'),uPt=u('pt'),uD=u('dpr');
  const texo=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texo);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  let d=1,L;
  function size(){
    const w=el.clientWidth||innerWidth,h=el.clientHeight||innerHeight;d=Math.min(2,devicePixelRatio||1);if(w*h*d*d>2.6e6)d=Math.sqrt(2.6e6/(w*h));
    cv.width=Math.round(w*d);cv.height=Math.round(h*d);gl.viewport(0,0,cv.width,cv.height);L=layout(w,h);
    const mx=Math.min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE)||2048),px=Math.min(mx/L.Uw,mx/L.Uh,L.s*d*1.1);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,flagPicture(L.Uw,L.Uh,px));
    gl.uniform2f(uRes,cv.width,cv.height);gl.uniform1f(uS,L.s*d);gl.uniform2f(uU,L.Uw,L.Uh);gl.uniform2f(u('O'),L.ox,L.oy);gl.uniform1f(uD,d);
  }
  size();addEventListener('resize',()=>{if(!finished)size();});
  gl.clearColor(0,0,0,0);
  let last=0;
  function frame(ts){
    if(finished)return;
    const dt=last?Math.min(.05,(ts-last)/1000):0;last=ts;clock+=dt;
    const pt=clock>=pullAt?clock-pullAt:-1;
    if(pt>=0)reveal();
    gl.uniform1f(uT,clock);gl.uniform1f(uPt,pt);
    gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    if(pt>PULL){finish();return;}
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // no WebGL: the flag as a picture with a moving sheen, slid off to the left
  function fallback(){
    const c2=document.createElement('canvas');cv.replaceWith(c2);el.classList.add('flat');
    const w=el.clientWidth||innerWidth,h=el.clientHeight||innerHeight,L=layout(w,h),dd=Math.min(2,devicePixelRatio||1);c2.width=w*dd;c2.height=h*dd;
    {const g2=c2.getContext('2d');g2.fillStyle='#dc1a20';g2.fillRect(0,0,c2.width,c2.height);g2.drawImage(flagPicture(L.Uw,L.Uh,L.s*dd),-L.ox*L.s*dd,-L.oy*L.s*dd);}
    let last=0;(function tick(ts){if(finished)return;const dt=last?Math.min(.05,(ts-last)/1000):0;last=ts;clock+=dt;
      if(clock>=pullAt){reveal();el.classList.add('slide');setTimeout(finish,1000);return;}requestAnimationFrame(tick);})(0);
  }
})();
