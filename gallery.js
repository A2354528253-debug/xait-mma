// Each miniature uses the same 360 × 210 coordinate system.
(() => {
  const panels = [...document.querySelectorAll('.math-tile canvas')];
  const dark = () => document.documentElement.dataset.theme === 'dark';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = 2 * Math.PI;
  const { sin, cos, exp } = Math;
  function paint(canvas, index, t) {
    const {x:mx,y:my,lift}=states[index];
    const ctx = canvas.getContext('2d');
    ctx.setTransform(2,0,0,2,0,0);
    ctx.clearRect(0,0,360,210);
    const ink = dark() ? '#c8defa' : '#20345b';
    const gold = dark() ? '#ffc266' : '#bd7517';
    function line(fn, n=90, alpha=1, width=1, color=ink, area=false) {
      ctx.beginPath();
      for(let i=0;i<=n;i++) ctx.lineTo(...fn(i/n));
      ctx.strokeStyle=color;
      ctx.lineWidth=width;
      ctx.globalAlpha=alpha;
      ctx.stroke();
      if(area){ctx.fillStyle=color;ctx.globalAlpha=.08;ctx.fill()}
    }
    function dot([x,y],r=3,color=ink) {
      ctx.globalAlpha=1;ctx.fillStyle=color;
      ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
    }
    if(index===0) {
      const a=.48+.24*sin(t)+mx*.95;
      const xy=(x,y)=>[180+x*cos(a)-y*sin(a),105+x*sin(a)+y*cos(a)];
      for(let i=-12;i<=12;i++){
        line(u=>xy(i*24,500*u-250),1,.14);
        line(u=>xy(500*u-250,i*24),1,.14);
      }
      const radius=34+my*15;
      const ellipse=u=>xy(radius*cos(u*tau),78*sin(u*tau));
      line(ellipse,120,.95,1.6,ink,true);
      line(u=>xy(0,156*u-78),1,.65);
      line(u=>xy(radius*(2*u-1),0),1,.65);
      dot(ellipse(t*.21),4,gold);dot(xy(0,0));
    } else if(index===1) {
      const a=t*1.9+mx*Math.PI;
      const amplitude=58-my*12;
      const orbit=v=>[85+58*cos(v),105-amplitude*sin(v)];
      line(u=>orbit(tau*u),100,.24);
      line(u=>[85+247*u,105],1,.24);
      line(u=>[150,35+140*u],1,.2);
      const [x,y]=orbit(a);
      line(u=>[85+(x-85)*u,105+(y-105)*u],1,.9,1.6);
      line(u=>[x+(150-x)*u,y],1,.55,1,gold);
      line(u=>[150+180*u,105-amplitude*sin(a-9*u)],140,.9,1.8);
      dot([x,y],4);dot([150,y],3,gold);
    } else if(index===2){
      const f=u=>155-86*exp(-((u-.26)**2)*17)-46*exp(-((u-.84)**2)*50)+10*sin(11*u+t);
      const n=Math.round((10+5*sin(t))*(1-lift)+14*lift-9*my);
      for(let i=0;i<n;i++){
        const y=f((i+.5)/n);
        ctx.globalAlpha=.09;ctx.fillStyle=ink;
        ctx.fillRect(24+i*312/n,y,312/n-1,175-y);
        line(u=>[24+i*312/n,y+(175-y)*u],1,.28);
      }
      line(u=>[16+326*u,175],1,.55);
      line(u=>[24+312*u,f(u)],140,1,2);
      const u=.5+.4*sin(t)*(1-lift)+.48*mx;dot([24+312*u,f(u)],4,gold);
    } else if(index===3){
      const curve=u=>[180+125*sin(3*u+.8*sin(t)+mx*2),105+(75-18*my)*sin(2*u)];
      for(let j=0;j<9;j++){
        line(u=>[180+125*sin(3*tau*u+.8*sin(t-j*.05)+mx*2),105+(75-18*my)*sin(2*tau*u)],220,j===0?.94:.11,j===0?1.5:.7);
      }
      dot(curve(t*.6),4,gold);
    } else if(index===4){
      const surface=(x,y)=>[180+92*x-68*y,108+30*x+38*y-(53-18*my)*sin(3*x+t+mx*2)*exp(-1.7*(x*x+y*y))];
      for(let j=-15;j<=15;j++){
        line(u=>surface(j/15,2*u-1),42,.28,.75);
        line(u=>surface(2*u-1,j/15),42,.28,.75);
      }
      line(u=>surface(2*u-1,my*.85),100,1,2);dot(surface(.85*sin(t),my*.85),4,gold);
    } else {
      t+=mx*1.6;
      const point=(u,v)=>{
        const tilt=t*.45+my*1.5;
        const x=cos(u)*cos(v), y=sin(u)*cos(tilt)-cos(u)*sin(v)*sin(tilt);
        return [180+88*(x*cos(t)-y*sin(t)),105+88*(x*sin(t)+y*cos(t))];
      };
      for(let i=0;i<48;i++)line(u=>point(tau*u,i*Math.PI/48),88,.13,.8);
      line(u=>point(tau*u,t),100,.96,1.7);dot(point(t*1.4,t),4,gold);
    }
  }
  // The outer tile stays still for hit testing while the layers inside it tilt.
  const states = panels.map(canvas => {
    const tile = canvas.closest('.math-tile');
    const state = { x:0, y:0, lift:0, tx:0, ty:0, active:0 };
    const probe=document.createElement('div');
    probe.className='probe';
    probe.hidden=true;
    probe.innerHTML='<span></span><i></i>';
    tile.append(probe);
    function locate(event){
      const rect=tile.getBoundingClientRect();
      const x=event.clientX-rect.left, y=event.clientY-rect.top;
      probe.hidden=false;
      probe.style.setProperty('--x',x+'px');
      probe.style.setProperty('--y',y+'px');
      const label=probe.firstChild;
      label.textContent='('+((x-rect.width/2)*2/rect.height).toFixed(2)+', '+(1-2*y/rect.height).toFixed(2)+')';
      label.style.left=Math.max(0,Math.min(rect.width-label.offsetWidth,x+10))+'px';
      label.style.top=(y<32?y+10:y-29)+'px';
    }
    function follow(event) {
      locate(event);
      if (!running || !event.isPrimary) return;
      const box = tile.getBoundingClientRect();
      const unit = n => Math.min(1,Math.max(-1,2*n-1));
      state.tx = unit((event.clientX-box.left)/box.width);
      state.ty = unit((event.clientY-box.top)/box.height);
      state.active = 1;
    }
    function release(){probe.hidden=true;state.active=state.tx=state.ty=0}
    tile.addEventListener('pointerenter',follow);
    tile.addEventListener('pointermove',follow);
    tile.addEventListener('pointerdown',follow);
    tile.addEventListener('pointerleave',release);
    tile.addEventListener('pointercancel',release);
    tile.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')release()});
    window.addEventListener('blur',release);
    return state;
  });
  let visible=false, running=false, frame=0, last=0, lastPaint=0;
  function position(canvas,s) {
    const face=canvas.parentElement;
    face.style.transform='translateZ('+s.lift*24+'px) rotateX('+(-s.y*11)+'deg) rotateY('+(s.x*13)+'deg)';
    face.style.setProperty('--lift',s.lift);
    face.style.setProperty('--shine-x',50+s.x*48+'%');
    face.style.setProperty('--shine-y',50+s.y*48+'%');
    canvas.style.transform='translate3d('+s.x*4+'px,'+s.y*4+'px,'+s.lift*14+'px)';
  }
  function tick(now){
    const k=1-exp(-Math.min(80,now-last)/80);
    last=now;
    const all=now-lastPaint>=48;
    if(all)lastPaint=now;
    panels.forEach((c,i)=>{
      const s=states[i];
      if(s.active || s.lift){
        s.x+=(s.tx-s.x)*k;
        s.y+=(s.ty-s.y)*k;
        s.lift+=(s.active-s.lift)*k;
        if(!s.active && s.lift<.002)s.lift=s.x=s.y=0;
        position(c,s);
        paint(c,i,now*.00074);
      } else if(all)paint(c,i,now*.00074);
    });
    frame=requestAnimationFrame(tick);
  }
  function refresh(){
    cancelAnimationFrame(frame);
    running=visible && !document.hidden && !reduce.matches &&
      document.querySelector('.motion-toggle').getAttribute('aria-pressed')==='true';
    panels.forEach((c,i)=>{
      const s=states[i];
      s.active=s.tx=s.ty=s.x=s.y=s.lift=0;
      position(c,s);
      if(visible)paint(c,i,1);
    });
    if(running)frame=requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(document.querySelector('.showcase'));
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('themechange',refresh);
  reduce.addEventListener('change',refresh);
  document.querySelector('.motion-toggle').addEventListener('click',refresh);
})();