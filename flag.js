/* Flag of the People's Republic of China, drawn to its official construction:
   3:2 field; the upper-left quarter is a 15 x 10 grid; the large star (radius 3) is centred at (5,5);
   the four small stars (radius 1) are centred at (10,2), (12,4), (12,7), (10,9), each with one point aimed at the large star's centre. */
(function(){
const RED='#DE2910',GOLD='#FFDE00';
function star(ctx,cx,cy,R,rot){
  const r=R*0.381966;ctx.beginPath();
  for(let i=0;i<10;i++){const a=rot+i*Math.PI/5,rr=i%2?r:R;ctx.lineTo(cx+rr*Math.cos(a),cy+rr*Math.sin(a));}
  ctx.closePath();ctx.fill();
}
function drawFlag(ctx,x,y,w,h){
  const u=w/30; // one grid unit
  ctx.fillStyle=RED;ctx.fillRect(x,y,w,h);ctx.fillStyle=GOLD;
  star(ctx,x+5*u,y+5*u,3*u,-Math.PI/2);
  for(const [cx,cy] of [[10,2],[12,4],[12,7],[10,9]]){
    const rot=Math.atan2(5-cy,5-cx); // a point aimed at the big star
    star(ctx,x+cx*u,y+cy*u,u,rot);
  }
}
window.drawFlag=drawFlag;

// Waving flag on a canvas. Returns {stop()}.
window.waveFlag=function(canvas,opts={}){
  const ctx=canvas.getContext('2d');let src=null,W=0,H=0,dpr=1,raf=0,t0=performance.now(),running=true;
  const still=opts.still||matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size(){
    const r=canvas.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);
    W=Math.max(1,Math.round(r.width*dpr));H=Math.max(1,Math.round(r.height*dpr));canvas.width=W;canvas.height=H;
    // the flag itself fills 90% of the canvas height so the wave has room above and below
    const fh=Math.round(H*.88),fw=Math.round(fh*1.5);
    src=document.createElement('canvas');src.width=fw;src.height=fh;drawFlag(src.getContext('2d'),0,0,fw,fh);
    if(still)frame(0);
  }
  function frame(now){
    raf=0;if(!src)return;
    const t=(now-t0)/1000,fw=src.width,fh=src.height,ox=Math.round((W-fw)/2),oy=Math.round((H-fh)/2);
    ctx.clearRect(0,0,W,H);
    const step=Math.max(2,Math.round(2*dpr)),amp=still?0:fh*.045;
    for(let x=0;x<fw;x+=step){
      const p=x/fw,env=Math.pow(p,.85);           // fixed at the hoist, freer at the fly
      const ph=p*2*Math.PI*1.25-t*2.4;
      const dy=amp*env*Math.sin(ph);
      const slope=env*Math.cos(ph);                // light and shade follow the folds
      ctx.drawImage(src,x,0,step,fh,ox+x,oy+dy,step+.6,fh);
      if(!still){const a=Math.abs(slope)*.16;ctx.fillStyle=slope>0?`rgba(255,255,255,${a*.55})`:`rgba(0,0,0,${a})`;ctx.fillRect(ox+x,oy+dy,step+.6,fh);}
    }
    if(!still&&running)raf=requestAnimationFrame(frame);
  }
  const ro=new ResizeObserver(()=>{size();});ro.observe(canvas);size();
  if(!still)raf=requestAnimationFrame(frame);
  return{stop(){running=false;if(raf)cancelAnimationFrame(raf);raf=0;},start(){if(still||running)return;running=true;raf=requestAnimationFrame(frame);}};
};
})();
