// Kar yalnızca bu dosyayı çağıran sayfaların üst menüsünde çalışır.
(() => {
  const bar = document.querySelector('header');
  if (!bar) return;
  bar.classList.add('winter');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  bar.append(canvas);
  const c = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rnd = Math.random, tau = Math.PI*2;
  let w,h,ledges,blocked,flakes,loose,scene,clock=0,previous,frame,last=0,visible=true;
  let floor, falling=0;
  function box(selector) {
    const b=bar.querySelector(selector).getBoundingClientRect(), a=canvas.getBoundingClientRect();
    return {x:b.left-a.left,y:b.top-a.top,r:b.right-a.left,b:b.bottom-a.top};
  }
  function setup(){
    w=bar.clientWidth; h=bar.clientHeight;
    const d=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*d); canvas.height=Math.round(h*d);
    c.setTransform(d,0,0,d,0,0);
    const social=box('.social-profiles'), lang=box('.lang'), button=box('.tools .button');
    blocked=[box('.brand img'),button];
    const gap=(social.y>lang.b ? button.x : lang.x)-social.r-12;
    const scale=Math.max(0,Math.min(1,(h-social.y+10)/70,gap/342));
    const right=social.r+6+gap;
    const ceiling=social.y>lang.b ? Math.max(lang.b,box('.brand .switch').b)+2 : 0;
    const size=Math.max(0,Math.min(1,(h-ceiling-2)/62,(gap-107*scale)/229));
    const travel=145*size;
    scene={x:social.r+6,scale,right,size,travel,ceiling};
    ledges=['.brand .switch','.lang'].map(selector=>{
      const a=box(selector), n=Math.ceil(a.r-a.x), seed=rnd()*10;
      const cap=Array.from({length:n},(_,i)=>Math.min(a.y-2,7.4+1.1*Math.sin(i*.12+seed)+.65*Math.cos(i*.31)+.4*Math.sin(i*.49+seed))*Math.min(1,Math.sqrt(Math.min(i+1,n-i)/7)));
      return {...a,n,cap,depth:cap.map(v=>reduced.matches?v:0)};
    });
    const rim=Math.min(w*.03,32),n=Math.max(2,Math.floor(w-2*rim));
    const cap=Array.from({length:n},(_,i)=>4.6+1.4*Math.sin(i*.047)+.8*Math.cos(i*.105));
    floor={x:rim,r:rim+n,y:h-.6,b:h,n,cap,depth:cap.map(v=>reduced.matches?v:0)};
    loose=[];previous=null;
    flakes=Array.from({length:Math.ceil(w*h/670)},()=>{
      const z=rnd();
      return {x:rnd()*w,y:rnd()*h,r:.48+1.18*z*z,speed:14+26*z,phase:rnd()*tau,v:0};
    });
    draw(0);run();
  }
  function dot(x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
  }
  function path(shape,color,width=0){
    const p=new Path2D(shape);
    if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke(p)}
    else {c.fillStyle=color;c.fill(p)}
  }
  // Kızak sağ üstten süzülür ve çizgiye yumuşakça iner.
  function sleigh(){
    const {size,right,travel,ceiling}=scene;
    if(size<.12)return;
    const t=reduced.matches?5:clock;
    function position(time){
      const q=Math.max(0,1-time/3.4);
      const glide=q**1.55;
      return [right+travel*glide,h-(h-ceiling+22*size)*glide];
    }
    c.save();
    c.beginPath();c.rect(scene.x+101*scene.scale,ceiling,right-scene.x-101*scene.scale,h-ceiling);c.clip();
    function glitter(i){
        const color=['#ffce61','#fff9df','#ffc987'][i%3];
        if(i%4===0)path('M0 -1.6L.28 -.3L1.2 0L.28 .3L0 1.6L-.28 .3L-1.2 0L-.28 -.3Z',color);
        else dot(0,0,.56,color);
    }
    const pitch=time=>Math.min(.105,.38*Math.max(0,1-time/3.4)**1.55);
    // Her parıltı doğduğu anda toynağın bulunduğu noktadan ayrılır.
    if(t<4){
      for(let i=Math.max(0,Math.floor((t-.55)*64));i<Math.min(218,t*64);i++){
        const birth=i/64, age=t-birth;
        if(age>=.55)continue;
        const front=i%2, leg=(i>>1)%4;
        const phase=19*birth-2.1*birth*birth+front*1.7+([3.14,0,0,3.14][leg]);
        const speed=Math.min(1,(1-birth/3.4)*5);
        const dx=126+64*front+[-8,8,-11,11][leg]+9*speed*Math.sin(phase);
        const dy=-1.4-5*speed*Math.max(0,Math.cos(phase));
        const [sx,sy]=position(birth), angle=pitch(birth);
        const x=sx+size*(-dx*Math.cos(angle)+dy*Math.sin(angle)+age*(24+13*Math.sin(i*7)));
        const y=sy+size*(dx*Math.sin(angle)+dy*Math.cos(angle)-age*(17+14*Math.cos(i*3))+age*age*72);
        c.save();c.translate(x,y);
        const r=size*(.6+1.12*Math.sin(i*13+age*9)**2);
        c.scale(r,r);c.globalAlpha=speed*(1-age/.55)**.85;
        glitter(i+Math.floor(i/8));c.restore();
      }
    }
    if(t<4.4){
      for(let i=0;i<105;i++){
        const birth=.18+i*.029,age=t-birth;
        if(age<0||age>1)continue;
        const [x,y]=position(birth);
        c.save();c.translate(x+size*(-92+10*Math.sin(i*23)+age*72),y+size*(-4+3*Math.cos(i*7)-age*(48+24*Math.sin(i))+age*age*85));
        const r=size*(.7+1.65*Math.sin(i*17+age*6)**2);
        c.scale(r,r);c.globalAlpha=(1-age)**.7;
        glitter(i);
        c.restore();
      }
    }
    const [x,y]=position(t);
    c.translate(x,y);
    const tilt=pitch(t);
    c.rotate(-tilt);
    c.scale(-size,size);
    c.lineCap='round';c.lineJoin='round';
    const gold='#ffcf68', red='#eb3645', white='#fffaf2', dark='#451e32';
    const q=Math.max(0,1-t/3.4), pace=Math.min(1,q*5);
    const stride=19*t-2.1*t*t;
    function deer(cx,phase,lead){
      const lift=pace*2.2*Math.sin(phase)**2;
      c.save();c.translate(cx,-lift);
      function leg(x,angle,far){
        const a=Math.sin(angle)*pace;
        const knee=x+4*a, foot=x+9*a, ground=-1.4+lift-5*pace*Math.max(0,Math.cos(angle));
        path('M'+x+' -20 L'+knee+' -10 L'+foot+' '+ground,far?'#864430':'#d18a51',3);
        path('M'+foot+' '+ground+'h2.2','#694037',2.7);
      }
      leg(-8,phase+3.14,true);leg(8,phase,true);
      path('M-13 -22Q-24 -30 -19 -20L-13 -17Z','#fff0cf');
      path('M-14 -16Q-21 -32 -2 -28Q10 -26 14 -39L21 -36Q18 -12 5 -14Q-6 -11 -14 -16','#bc6938');
      path('M-11 -16Q10 -12 19 -32Q14 -9 -11 -16','#f6d4a4');
      leg(-11,phase,false);leg(11,phase+3.14,false);
      path('M16 -41Q6 -46 7 -55M9 -48L3 -51M12 -45L13 -53M19 -41Q25 -49 22 -56M23 -50L29 -54M23 -48L19 -52','#eac287',2);
      path('M14 -39Q4 -39 5 -45Q13 -46 16 -41','#d99356');
      dot(18,-38,7.2,'#cb7a40');
      path('M20 -42L30 -38Q33 -31 20 -33Z','#f9d6ab');
      dot(20,-40,1.6,'#201622');dot(20.4,-40.5,.5,'white');
      dot(30,-37,lead?3:2,lead?'#ff4344':'#422632');dot(30,-38,.75,'white');
      path('M10 -32L19 -28M-4 -27L-4 -15','#d82c40',3);
      dot(17,-27,2.2,gold);dot(-4,-21,1.7,gold);
      c.restore();
      return -30-lift;
    }
    const y1=deer(126,stride,false),y2=deer(190,stride+1.7,true);
    const sag=5+pace*2*Math.sin(stride);
    for(const offset of [0,3]){
      path('M78 -30 Q103 '+(-29+sag+offset)+' 140 '+y1+' Q173 '+(-29+sag+offset)+' 204 '+y2,
        offset?'#dd6444':'#ffda88',1.15);
    }
    path('M22 -11L18 -1M69 -11L73 -1M6 -1H82Q98 -1 96 -11Q95 -17 90 -13',gold,2);
    function gift(x,y,w,h,paint,ribbon,angle){
      c.save();c.translate(x,y);c.rotate(angle);
      c.fillStyle=paint;c.fillRect(-w/2,0,w,h);
      c.fillStyle=ribbon;c.fillRect(-1.6,0,3.2,h);c.fillRect(-w/2-1,3,w+2,2);
      path('M0 0C-11 -2 -5 -10 0 0C6 -10 10 -2 0 0',ribbon,1.6);
      c.restore();
    }
    gift(26,-44,18,30,'#147968',gold,-.13);
    gift(12,-36,16,18,'#b44b72','#ffe4aa',-.2);
    gift(38,-34,17,21,'#eda647','#fff4da',.08);
    // Manto, kürk, sakal ve şapka
    dot(58,-25,15,red);
    path('M53 -24Q65 -20 76 -29', '#b81734',8);
    path('M72 -30L75 -25',white,4);dot(78,-30,4,'#20816d');
    dot(59,-41,12,white);dot(61,-41,9.5,'#ffc192');
    path('M51 -42Q54 -36 61 -37Q69 -38 71 -40Q73 -28 64 -25Q52 -26 51 -42',white);
    dot(59,-42,1.1,dark);dot(66,-42,1.1,dark);
    dot(63,-39,2.3,'#f28b70');
    path('M61 -35Q64 -33 66 -35',dark,1.2);
    path('M48 -47Q41 -53 38 -49Q50 -68 62 -58Q67 -55 70 -47Z',red);
    path('M49 -47Q57 -50 69 -47',white,5);
    dot(38,-49,4,white);
    path('M4 -27Q17 -30 27 -21Q33 -16 57 -17Q77 -17 83 -26Q91 -28 87 -21L78 -9Q74 -6 64 -6H23Q12 -7 9 -21Z','#b91c38');
    path('M10 -24Q19 -23 27 -17Q45 -9 81 -18L76 -11H24Q14 -11 10 -24',red);
    path('M4 -27Q17 -30 27 -21Q33 -16 57 -17Q77 -17 83 -26Q91 -28 87 -21',gold,2.3);
    path('M23 -7H71',gold,1.5);
    path('M48 -17L49 -14L53 -13L49 -12L48 -9L47 -12L43 -13L47 -14Z',gold);
    c.restore();
  }
  function ornaments(){
    if(scene.scale<.12)return;
    c.save();c.translate(scene.x,h);c.scale(scene.scale,scene.scale);c.lineCap='round';
    const ice='#f3faff';
    path('M0 0 Q7 -5 17 -3 Q25 -6 41 -3 Q50 -1 57 -3 Q80 -6 101 0Z',ice);
    path('M23 -13H30V-2H23Z','#a26a42');
    for(let i=0;i<3;i++){
      c.save();c.translate(26,-27-i*12);c.scale(1-i*.19,1);
      path('M0 -14 Q-9 4 -25 15 Q-20 16 -15 15 L-18 18 Q-6 17 0 15 Q8 18 19 18 L15 15 Q21 16 25 15 Q10 4 0 -14', ['#14604f','#198066','#269477'][i]);
      path('M0 -14 Q-9 4 -25 15 Q-16 14 -11 8 Q-8 10 -4 6 Q0 10 4 6 Q8 10 11 8 Q17 14 25 15 Q10 4 0 -14',ice);
      path('M-14 10 Q-2 18 14 10','#fac35d',.9);
      c.restore();
    }
    [[16,-14],[31,-17],[39,-14],[21,-26],[33,-29],[27,-40],[18,-35],[27,-10]].forEach(([x,y],i)=>{
      dot(x,y,2.1,i%2?'#ff6256':'#ffce57');dot(x-.6,y-.6,.7,'white');
    });
    path('M26 -70 L28 -65 L33 -65 L29 -61 L31 -56 L26 -59 L21 -56 L23 -61 L19 -65 L24 -65Z','#ffda76');
    c.translate(74,0);
    path('M-8 -23L-21 -30L-22 -34M-21 -30L-26 -30M8 -23L21 -32L22 -36M21 -32L26 -33','#ad7e55',1.8);
    for(const [y,r] of [[-12,12],[-26,9],[-40,8]]){
      const g=c.createRadialGradient(-3,y-4,1,0,y,r);
      g.addColorStop(0,'white');g.addColorStop(.68,'#eef6ff');g.addColorStop(1,'#afc6de');
      dot(0,y,r,g);
    }
    path('M-7 -32Q0 -30 7 -32M-5 -31L-8 -22','#e74341',4);
    for(const y of [-26,-20,-13])dot(1,y,1.35,'#233243');
    dot(-5,-42,1,'#182035');dot(.5,-42,1,'#182035');
    path('M-3 -41L-13 -38L-3 -38Z','#fa8c28');
    path('M-4 -36Q-1 -34 2 -37','#172433',1);
    path('M-8 -46Q-6 -60 9 -52L12 -47Q6 -50 6 -44Z','#e34643');
    path('M-8 -46Q0 -48 7 -45',ice,3.5);dot(12,-47,2.8,ice);
    c.restore();
  }
  function deposit(a,i,r){
    for(let j=Math.max(0,i-7);j<=Math.min(a.n-1,i+7);j++){
      const u=(j-i)/7;
      a.depth[j]=Math.max(a.depth[j],Math.min(a.cap[j],a.depth[j]+r*1.35*(1-u*u)**2));
    }
  }
  function ridge(a){
    const g=c.createLinearGradient(0,a.y-6,0,a.y+2);
    g.addColorStop(0,'#fff');g.addColorStop(.55,'#e8f4ff');g.addColorStop(1,'#9bb6d4');
    c.fillStyle=g;c.beginPath();
    for(let i=0;i<a.n;i++)c.lineTo(a.x+i,a.y-a.depth[i]);
    for(let i=a.n-1;i>=0;i--)c.lineTo(a.x+i,a.y+Math.min(1,a.depth[i])*(1.4+.55*Math.sin(i*.33)));
    c.closePath();c.fill();
  }
  function shed(x,y,vx,vy,r){
    if(falling>=96)return;
    const el=document.createElement('i');
    el.className='winter-spill';el.setAttribute('aria-hidden','true');
    el.style.left=(x-r)+'px';el.style.top=(y-r)+'px';
    el.style.width=el.style.height=(2*r)+'px';bar.append(el);falling++;
    // Match the toolbar grains: lateral drag and gravity, including below the header.
    const duration=.44+rnd()*.12;
    const frames=Array.from({length:9},(_,i)=>{
      const t=duration*i/8;
      const dx=Math.max(-x+r,Math.min(w-x-r,vx*(1-Math.exp(-1.45*t))/1.45));
      return {transform:'translate('+dx+'px,'+(vy*t+220*t*t)+'px)',opacity:Math.min(1,(8-i)/3)};
    });
    const anim=el.animate(frames,{duration:duration*1000});
    anim.onfinish=anim.oncancel=()=>{el.remove();falling--};
  }
  function sweep(e){
    if(reduced.matches)return;
    const radius=e.pointerType==='touch'?24:12;
    const b=canvas.getBoundingClientRect(), x=e.clientX-b.left,y=e.clientY-b.top;
    const old=previous;previous={x,y,t:e.timeStamp};
    if(!old||e.timeStamp-old.t>160)return;
    const dx=x-old.x;
    if(Math.abs(dx)<.2)return;
    const speed=Math.sign(dx)*Math.min(320,Math.abs(dx)*1000/Math.max(8,e.timeStamp-old.t));

    for(const f of flakes)if(Math.hypot(f.x-x,f.y-y)<48)f.v+=dx*1.8;
    for(const a of [...ledges,floor]){
      const lo=Math.max(0,Math.floor(Math.min(old.x,x)-a.x-radius));
      const hi=Math.min(a.n-1,Math.ceil(Math.max(old.x,x)-a.x+radius));
      for(let i=lo;i<=hi;i++){
        const u=Math.min(1,Math.max(0,(a.x+i-old.x)/dx));
        const dist=Math.hypot(a.x+i-old.x-u*dx,a.y-a.depth[i]*.5-old.y-u*(y-old.y));
        if(dist>=radius||!a.depth[i])continue;
        const amount=a.depth[i]*Math.min(1,(radius-dist)*.17);
        a.depth[i]-=amount;
        if(rnd()<amount*.22 && loose.length<340){
          const grain={x:a.x+i,y:a.y-a.depth[i]-rnd()*amount,vx:speed*(.24+rnd()*.54),vy:-12-rnd()*52,r:.55+rnd()*Math.min(2,amount*.42)};
          if(a===floor)shed(grain.x,grain.y,grain.vx,grain.vy,grain.r);
          else loose.push(grain);
        }
      }
    }
  }
  let finger=null,blockClick=false;
  bar.addEventListener('pointerdown',e=>{
    blockClick=false;
    if(e.pointerType!=='touch'||!e.isPrimary||reduced.matches){finger=null;previous=null;return}
    finger={id:e.pointerId,x:e.clientX,y:e.clientY,mode:0};
    previous=null;sweep(e);
  },{passive:true});
  bar.addEventListener('pointermove',e=>{
    if(e.pointerType!=='touch'){sweep(e);return}
    if(!finger||finger.id!==e.pointerId)return;
    if(!finger.mode){
      const dx=Math.abs(e.clientX-finger.x),dy=Math.abs(e.clientY-finger.y);
      if(Math.max(dx,dy)<7)return;
      finger.mode=dx>dy*1.15?1:-1;
    }
    if(finger.mode===1){blockClick=true;sweep(e)}
  },{passive:true});
  function finish(e){if(finger?.id===e.pointerId){finger=null;previous=null}}
  bar.addEventListener('pointerup',finish,{passive:true});
  bar.addEventListener('pointercancel',finish,{passive:true});
  bar.addEventListener('pointerleave',()=>{if(!finger)previous=null});
  bar.addEventListener('click',e=>{
    if(blockClick&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
    blockClick=false;
  },true);
  function draw(dt){
    clock+=dt;c.clearRect(0,0,w,h);ornaments();sleigh();
    c.save();c.beginPath();c.rect(0,0,w,h);
    for(const a of blocked)c.rect(a.x-2,a.y-2,a.r-a.x+4,a.b-a.y+4);
    c.clip('evenodd');
    for(const f of flakes){
      const old=f.y;
      f.v*=Math.exp(-dt*5);
      f.x=(f.x+dt*(f.v+6*Math.sin(clock*.8)+9*Math.cos(f.phase+clock*1.6))+w)%w;
      f.y+=dt*f.speed;
      for(const a of ledges){
        const i=Math.floor(f.x-a.x);
        if(i<0||i>=a.n)continue;
        const top=a.y-a.depth[i];
        if(dt>0&&old<=a.y && f.y+f.r>=top){
          deposit(a,i,f.r);f.y=h+5;break;
        }
      }
      const fi=Math.floor(f.x-floor.x);
      if(dt>0&&f.y<=h+2&&fi>=0&&fi<floor.n&&f.y+f.r>=floor.y-floor.depth[fi]){
        deposit(floor,fi,f.r*.75);f.y=h+5;
      }
      if(f.y>h+2){f.x=rnd()*w;f.y=-2;continue}
      if(ledges.some(a=>f.x>=a.x&&f.x<=a.r&&f.y>=a.y&&f.y<a.b))continue;
      c.globalAlpha=.28+.36*f.r;
      dot(f.x,f.y,f.r,'#eaf6ff');
    }
    c.globalAlpha=1;
    ridge(floor);for(const a of ledges)ridge(a);
    loose=loose.filter(p=>{
      p.vy+=440*dt;p.vx*=Math.exp(-1.45*dt);p.x+=p.vx*dt;p.y+=p.vy*dt;
      if(p.y>h+3)return false;
      c.globalAlpha=Math.min(1,(h+3-p.y)/12);dot(p.x,p.y,p.r,'white');return true;
    });
    c.restore();
  }
  function tick(t){
    if(t-last>=1000/45){draw(Math.min(.05,(t-last)/1000));last=t}
    frame=requestAnimationFrame(tick);
  }
  function run(){
    cancelAnimationFrame(frame);
    if(visible&&!document.hidden&&!reduced.matches){last=performance.now();frame=requestAnimationFrame(tick)}
  }
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;run()}).observe(bar);
  const resize=new ResizeObserver(setup);
  bar.querySelectorAll('nav,.switch,.social-profiles,.button').forEach(el=>resize.observe(el));
  document.addEventListener('visibilitychange',run);
  reduced.addEventListener('change',setup);
  setup();
})();
