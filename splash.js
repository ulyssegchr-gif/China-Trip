/* Opening screen: the flag of the People's Republic of China waving like silk for five seconds,
   then pulled off to the left to reveal the site. A tap, a click or a key skips straight to the pull.
   Drawn with WebGL (a full-screen shader: folds, light, sheen and weave); a plain picture if WebGL is missing;
   a still flag that fades out for people who ask for less motion. */
(function(){
  const el=document.getElementById('splash');if(!el)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('splashing');
  const skipBtn=el.querySelector('.skip');skipBtn.textContent=window.TRIP_LANG==='en'?'Skip':'Passer';
  let revealed=false,finished=false;const onR=[],onD=[];
  window.TripSplash={active:true,onReveal(f){revealed?f():onR.push(f);},onDone(f){finished?f():onD.push(f);}};
  function reveal(){if(revealed)return;revealed=true;el.classList.add('pulling');onR.forEach(f=>f());}
  function finish(){if(finished)return;finished=true;reveal();TripSplash.active=false;el.remove();document.documentElement.classList.remove('splashing');onD.forEach(f=>f());}

  const HOLD=5,PULL=1.5;          // seconds of waving, seconds of pulling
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
  // how the flag sits on the screen: the stars always in view at the top left, the cloth always filling the screen
  function layout(w,h){const s=w>=h*1.25?Math.max(w/30,h/20):w/13.2;return{s,Uw:(w*1.3)/s+2,Uh:(h*1.15)/s+1};}

  if(reduce){
    const cv=el.querySelector('canvas'),w=innerWidth,h=innerHeight,L=layout(w,h),d=Math.min(2,devicePixelRatio||1);
    cv.width=w*d;cv.height=h*d;const g=cv.getContext('2d');g.drawImage(flagPicture(L.Uw,L.Uh,L.s*d),-.6*L.s*d,-.4*L.s*d);
    setTimeout(()=>{reveal();el.classList.add('fade');setTimeout(finish,500);},1400);return;
  }

  const cv=el.querySelector('canvas');
  const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});
  if(!gl){fallback();return;}

  const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS=`precision highp float;
uniform sampler2D tex;uniform vec2 res;uniform float s;uniform vec2 U;uniform float t;uniform float pt;uniform float dpr;
const float PI=3.14159265;
// height of the cloth and its slope: long folds running from bottom left to top right, travelling with the wind,
// calm at the pole (left) and fuller towards the fly (right), plus quicker ripples
float H(vec2 q,float boost,out vec2 g){
  float x=clamp(q.x/res.x,-.2,1.4),amp=(.3+.7*smoothstep(-.05,1.,x))*boost;
  float L=max(res.x,res.y*.9);
  // long folds running from bottom left to top right, gently curved, travelling with the wind
  float wk=2.*PI/(L*1.25),wa=L*.07,wp=q.y*wk+t*.55;
  vec2 r=vec2(q.x+sin(wp)*wa,q.y);
  vec2 d1=normalize(vec2(1.,.8)),d2=normalize(vec2(1.,.52)),d3=normalize(vec2(1.,1.2));
  float k1=2.*PI/(L*.48),k2=2.*PI/(L*.27),k3=2.*PI/(L*.82);
  float p1=dot(r,d1)*k1-t*1.55,p2=dot(r,d2)*k2-t*2.2+1.3,p3=dot(r,d3)*k3-t*.95+2.2;
  float h=amp*(sin(p1)+.34*sin(p2)+.62*sin(p3));
  g=amp*(cos(p1)*k1*d1+.34*cos(p2)*k2*d2+.62*cos(p3)*k3*d3);
  g.y+=g.x*cos(wp)*wk*wa;
  return h;
}
float ease(float x){x=clamp(x,0.,1.);return x*x*x;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
  // pulled off to the left: the pole side goes first, the fly follows a moment later
  float pull=pt<0.?0.:1.,D=res.x*1.45,q0x=p.x;
  vec2 q=p;
  if(pt>=0.){for(int i=0;i<4;i++){float lag=.32*clamp(q.x/res.x,0.,1.3);q.x=p.x+D*ease((pt-lag)/1.15);}}
  float local=pt<0.?0.:clamp((pt-.32*clamp(q.x/res.x,0.,1.3))/1.15,0.,1.);
  float boost=1.+1.6*local;
  vec2 g;float A=res.x*.016;float h=H(q,boost,g);
  q.y+=h*A*.55;                                   // the folds bend the stars a little
  q.x+=h*A*.25;
  // the cloth ends a little past the right edge of the screen, with a soft ragged edge
  float edge=res.x*1.12+sin(q.y*.011+t*2.6)*res.x*.012+sin(q.y*.031-t*4.1)*res.x*.005;
  float inside=1.-smoothstep(edge-1.5*dpr,edge+1.5*dpr,q.x);
  vec2 uv=(q/(s)+vec2(.6,.4))/U;
  vec3 col=texture2D(tex,clamp(uv,0.,1.)).rgb;
  // light from the top left: soft diffuse, a strong silky sheen on the ridges, deep red in the folds
  vec3 n=normalize(vec3(-g*A*3.4,1.));
  vec3 Ld=normalize(vec3(-.45,-.55,.7));
  float dif=max(dot(n,Ld),0.);
  vec3 Hh=normalize(Ld+vec3(0.,0.,1.));
  float sp=pow(max(dot(n,Hh),0.),30.);
  float weave=sin((q.x+q.y*1.7)*(PI/(1.6*dpr)))*.5+.5;             // fine diagonal threads
  float slub=sin(q.y*.07+sin(q.x*.013)*3.)*.5+.5;                    // a slight unevenness in the silk
  vec3 c=col*(.2+.95*pow(dif,1.4));
  c+=sp*mix(vec3(1.,.62,.62),vec3(1.,.95,.72),step(.5,col.g))*(.32+.1*weave);
  c*=.97+.05*weave*slub;
  // a little darker towards the corners, like the photo
  vec2 vn=p/res-.5;c*=1.-.22*dot(vn,vn);
  // the cloth casts a soft shadow on the page it uncovers
  float sh=pt<0.?0.:(1.-inside)*.42*(1.-smoothstep(0.,res.x*.09,q.x-edge));
  float a=inside;
  gl_FragColor=vec4(c*a,a)+vec4(0.,0.,0.,sh*(1.-a));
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
    const w=innerWidth,h=innerHeight;d=Math.min(2,devicePixelRatio||1);if(w*h*d*d>2.6e6)d=Math.sqrt(2.6e6/(w*h));
    cv.width=Math.round(w*d);cv.height=Math.round(h*d);gl.viewport(0,0,cv.width,cv.height);L=layout(w,h);
    const mx=Math.min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE)||2048),px=Math.min(mx/L.Uw,mx/L.Uh,L.s*d*1.1);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,flagPicture(L.Uw,L.Uh,px));
    gl.uniform2f(uRes,cv.width,cv.height);gl.uniform1f(uS,L.s*d);gl.uniform2f(uU,L.Uw,L.Uh);gl.uniform1f(uD,d);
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
    const w=innerWidth,h=innerHeight,L=layout(w,h),dd=Math.min(2,devicePixelRatio||1);c2.width=w*dd;c2.height=h*dd;
    c2.getContext('2d').drawImage(flagPicture(L.Uw,L.Uh,L.s*dd),-.6*L.s*dd,-.4*L.s*dd);
    let last=0;(function tick(ts){if(finished)return;const dt=last?Math.min(.05,(ts-last)/1000):0;last=ts;clock+=dt;
      if(clock>=pullAt){reveal();el.classList.add('slide');setTimeout(finish,1000);return;}requestAnimationFrame(tick);})(0);
  }
})();
