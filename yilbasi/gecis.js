(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 function burst(){
  if(reduce.matches||document.hidden||document.querySelector('.snow-pass'))return;
  const el=document.createElement('canvas');el.className='snow-pass';el.setAttribute('aria-hidden','true');
  const g=el.getContext('2d');if(!g)return;
  document.body.append(el);
  const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,1.5);
  el.width=w*d;el.height=h*d;g.scale(d,d);
  const arr=Array.from({length:Math.min(145,Math.ceil(w/10))},(_,i)=>({x:Math.random()*w,y:Math.random()*h-h*.15,r:1+Math.random()*2.9,v:Math.random(),star:i%11===0}));
  let start=performance.now();
  function frame(now){
   const t=(now-start)/740;if(t>=1||document.hidden||reduce.matches){el.remove();return}
   g.clearRect(0,0,w,h);g.fillStyle='white';g.strokeStyle='#eff7ff';g.lineCap='round';
   for(const p of arr){
    g.globalAlpha=Math.sin(Math.PI*t)**.72*(.5+.48*p.v);
    const x=p.x+(35+85*p.v)*t+4*Math.sin(t*4+p.x),y=p.y+t*(64+p.v*115);
    g.beginPath();
    if(p.star){for(let k=0;k<3;k++){const a=k*Math.PI/3+t*.55,dx=Math.cos(a)*p.r*1.7,dy=Math.sin(a)*p.r*1.7;g.moveTo(x-dx,y-dy);g.lineTo(x+dx,y+dy)}g.stroke()}
    else{g.arc(x,y,p.r,0,2*Math.PI);g.fill()}
   }
   requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
 }
 // Sayfa bağlantıları normal çalışır. Yeni belge açılınca veya geri dönülünce kar geçer.
 window.addEventListener('pageshow',burst);
 window.addEventListener('pagehide',()=>document.querySelector('.snow-pass')?.remove());
})();
