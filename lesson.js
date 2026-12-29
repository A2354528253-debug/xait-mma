(() => {
  const desk=document.querySelector('.desk');
  const get=s=>desk.querySelector(s);
  const tabs=[...desk.querySelectorAll('.demo-head button')];
  const canvas=get('canvas'), ctx=canvas.getContext('2d');
  const slider=get('.playback input'), play=get('.playback button');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const motion=()=>!reduced.matches && document.querySelector('.motion-toggle').getAttribute('aria-pressed')==='true';
  const lessons=[
    ['定义','黎曼积分','将区间等分，用矩形面积之和近似曲线下的面积。','∫₀⁴ f(x) dx ≈ Σ f(xᵢ*) Δx',2,40,8],
    ['定理','特征值与特征方向','向量沿特征方向时，变换后的向量与它共线。','Av = λv， A = [[1.3, 0.6], [0.6, 1.3]]',0,360,61],
    ['迭代','矩阵与轨迹','每次旋转 30° 并缩短至原长的 92%，观察轨迹。','vₙ₊₁ = 0.92 R(30°) vₙ',1,32,12],
    ['函数','正弦与高斯曲线','切换函数，拖动滑杆或曲线区域调节参数。','y = sin(kx)　或　y = exp(−kx²)']
  ];
  const extras=window.libraryModels || [];
  const originalCount=tabs.length;
  lessons.length=originalCount;
  for(const model of extras){
    const button=document.createElement('button');
    button.textContent=model.tab;
    get('.demo-head div').append(button);
    tabs.push(button);
    lessons.push([model.type,model.title,model.body,model.formula,model.min,model.max,model.value]);
  }
  const functionView=i=>i===3 && !!get('.graph-paper');
  const extra=()=>extras[mode-originalCount];
  let mode=0, visible=false, playing=motion(), frame=0, phase=0, last=0, cursor=null;
  const {cos,sin,PI}=Math;
  function draw(){
    if(functionView(mode))return;
    const colors=getComputedStyle(desk);
    const ink=colors.getPropertyValue('--navy'),gold=colors.getPropertyValue('--orange');
    const k=slider.valueAsNumber;
    ctx.setTransform(2,0,0,2,0,0);
    ctx.clearRect(0,0,600,276);
    function line(points,color=ink,width=1,alpha=1){
      ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.globalAlpha=alpha;
      points.forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke();ctx.globalAlpha=1;
    }
    function dot([x,y],color=gold,r=4){
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill();
    }
    function label(text,x,y){
      ctx.font='17px monospace';
      const w=ctx.measureText(text).width+12;
      x=Math.max(4,Math.min(x+9,596-w));y=Math.max(28,y-12);
      ctx.fillStyle=colors.getPropertyValue('--paper-bright');ctx.fillRect(x,y-20,w,26);
      ctx.fillStyle=ink;ctx.fillText(text,x+6,y);
    }
    let status;
    if(extra()){
      ctx.save();
      status=extra().draw({ctx,k,cursor,line,dot,label,ink,gold});
      ctx.restore();
    }else if(mode===0){
      const f=x=>1.1+.43*cos(1.15*x)+.13*sin(3.1*x);
      const point=x=>[40+x*133,242-117*f(x)];
      line([[22,242],[586,242]],ink,1.4,.55);line([[40,15],[40,257]],ink,1.4,.55);
      let sum=0;
      for(let i=0;i<k;i++){
        const x=(i+.5)*4/k,p=point(x);
        sum+=f(x)*4/k;
        ctx.fillStyle=ink;ctx.globalAlpha=.105;
        ctx.fillRect(40+i*532/k,p[1],532/k-1,242-p[1]);ctx.globalAlpha=1;
        line([[40+i*532/k,242],[40+i*532/k,p[1]],[40+(i+1)*532/k,p[1]]],ink,1,.35);
        dot(p,gold,3.6);
      }
      line(Array.from({length:241},(_,i)=>point(i/60)),ink,3);
      status='n='+k+'  S≈'+sum.toFixed(3);
      if(cursor){
        const x=Math.max(0,Math.min(4,(cursor.x-40)/133)),p=point(x);
        line([[p[0],242],p,[40,p[1]]],gold,1.5,.75);dot(p);
        label('('+x.toFixed(2)+', '+f(x).toFixed(2)+')',...p);
      }
    }else{
      const xy=(x,y)=>[300+x*77,138-y*77];
      for(let i=-8;i<=8;i++){
        line([xy(i/2,-2),xy(i/2,2)],ink,1,i?.1:.4);
        line([xy(-4,i/2),xy(4,i/2)],ink,1,i?.1:.4);
      }
      if(mode===1){
        const A=(x,y)=>xy(1.3*x+.6*y,.6*x+1.3*y);
        for(let i=-7;i<=7;i++){
          line([A(i/2,-5),A(i/2,5)],ink,1,.12);
          line([A(-5,i/2),A(5,i/2)],ink,1,.12);
        }
        const a=k*PI/180,x=cos(a),y=sin(a);
        ctx.setLineDash([6,6]);
        line([xy(-2,-2),xy(2,2)],ink,1,.5);line([xy(-2,2),xy(2,-2)],ink,1,.5);
        line(Array.from({length:121},(_,i)=>xy(cos(i*PI/60),sin(i*PI/60))),gold,1,.6);
        ctx.setLineDash([]);
        line(Array.from({length:121},(_,i)=>A(cos(i*PI/60),sin(i*PI/60))),ink,2);
        for(const [p,c,name] of [[A(x,y),ink,'Av'],[xy(x,y),gold,'v']]){
          line([[300,138],p],c,3);dot(p,c,5);label(name,...p);
        }
        status='θ = '+k+'°';
      }else{
        const points=Array.from({length:k+1},(_,i)=>xy(1.64*.92**i*cos(i*PI/6),1.64*.92**i*sin(i*PI/6)));
        line(points,ink,2.6);points.forEach(p=>dot(p,ink,3));dot(points[k],gold,6);
        label('v'+k,...points[k]);status='n = '+k;
      }
      if(cursor){
        const {x,y}=cursor;dot([x,y]);
        label('('+((x-300)/77).toFixed(2)+', '+((138-y)/77).toFixed(2)+')',x,y+45);
      }
    }
    get('.playback output').value=status;
    canvas.setAttribute('aria-label',lessons[mode][1]+' '+status);
  }
  function tick(now){
    if(now-last>45){
      phase+=Math.min(100,now-last)*.0007;last=now;
      const [min,max]=lessons[mode].slice(4);
      slider.value=min+(max-min)*(.5+.5*sin(phase));draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    play.textContent=playing?'Ⅱ':'▶';
    play.setAttribute('aria-label',playing?'暂停动画':'播放动画');
    if(playing && visible && !document.hidden && !functionView(mode)){
      last=performance.now();frame=requestAnimationFrame(tick);
    }
    draw();
  }
  function seek(){
    phase=Math.asin(2*(slider.valueAsNumber-Number(slider.min))/(slider.max-slider.min)-1);
    sync();
  }
  function select(i){
    mode=i;cursor=null;
    const [type,title,body,formula,min,max,value]=lessons[i];
    tabs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    const tag=document.createElement('span');
    tag.textContent=type;
    get('.sheet h3').replaceChildren(tag,title);
    desk.querySelectorAll('.rail i').forEach((mark,j)=>mark.classList.toggle('current',i===j));
    get('.sheet p').textContent=body;
    get('.equation').textContent=formula;
    get('.interactive').hidden=functionView(i);
    if(get('.graph-paper'))get('.graph-paper').hidden=!functionView(i);
    if(functionView(i)){sync();return}
    slider.step=extra()?.step ?? 1;
    slider.min=min;slider.max=max;slider.value=value;
    slider.setAttribute('aria-label',extra()?.parameter ?? ['矩形数量','向量角度','迭代次数'][mode]);
    seek();
  }
  tabs.forEach((b,i)=>b.onclick=()=>select(i));
  play.onclick=()=>{playing=!playing;sync()};
  slider.oninput=()=>{playing=false;seek()};
  function inspect(e){
    const r=canvas.getBoundingClientRect();
    cursor={x:600*(e.clientX-r.left)/r.width,y:276*(e.clientY-r.top)/r.height};
    if(canvas.hasPointerCapture(e.pointerId)){
      playing=false;
      slider.value=mode===1?(Math.atan2(138-cursor.y,cursor.x-300)*180/PI+360)%360:
        Number(slider.min)+(slider.max-slider.min)*Math.max(0,Math.min(1,cursor.x/600));
      seek();
    }else draw();
  }
  canvas.onpointerdown=e=>{if(e.isPrimary){canvas.setPointerCapture(e.pointerId);inspect(e)}};
  canvas.onpointermove=inspect;
  canvas.onpointerleave=canvas.onpointercancel=()=>{cursor=null;draw()};
  function offset(x,y){
    for(const [key,v] of Object.entries({bx:-5*x,by:-5*y,fx:7*x,fy:7*y}))desk.style.setProperty('--'+key,v+'px');
  }
  desk.onpointermove=e=>{
    if(!motion()||e.pointerType!=='mouse'||e.buttons)return;
    const r=desk.getBoundingClientRect();offset(2*(e.clientX-r.left)/r.width-1,2*(e.clientY-r.top)/r.height-1);
  };
  desk.onpointerleave=()=>offset(0,0);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(desk);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('themechange',draw);
  function reset(){playing=motion();offset(0,0);sync()}
  document.querySelector('.motion-toggle').addEventListener('click',reset);
  reduced.addEventListener('change',reset);
  select(0);
})();