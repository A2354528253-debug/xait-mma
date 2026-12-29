(() => {
  const $=s=>document.querySelector(s);
  const mail='A3297737928@163.com';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const moves=()=>!reduced.matches && $('.motion-toggle').getAttribute('aria-pressed')==='true';
  const tasks=[];
  // Uniform point counts allow each card to morph from the previous sculpture.
  const particleForms=['莫比乌斯环','克莱因瓶','三叶结','心形曲面','双曲抛物面','洛伦兹吸引子'];
  const clouds=[];
  function pointsFor(index){
    if(clouds[index])return clouds[index];
    const {sin,cos,PI}=Math;
    const pts=[];
    let x=.1,y=.2,z=.3;
    for(let i=-1200;i<3200;i++){
      if(index===5){
        const h=.006;
        [x,y,z]=[x+h*10*(y-x),y+h*(x*(28-z)-y),z+h*(x*y-8*z/3)];
      }
      if(i<0)continue;
      const u=2*PI*(i%160)/160, t=Math.floor(i/160)/19, v=t*2*PI;
      if(index===0){
        const w=(t-.5)*1.15,r=1+w*cos(u/2);
        pts.push([r*cos(u),r*sin(u),w*sin(u/2)]);
      }else if(index===1){
        const a=cos(u/2)*sin(v)-sin(u/2)*sin(2*v);
        pts.push([(2+a)*cos(u),(2+a)*sin(u),sin(u/2)*sin(v)+cos(u/2)*sin(2*v)]);
      }else if(index===2){
        const a=sin(u)+2*sin(2*u), b=cos(u)-2*cos(2*u);
        pts.push([a+.3*cos(v)*cos(3*u),b+.3*cos(v)*sin(3*u),-sin(3*u)+.3*sin(v)]);
      }else if(index===3){
        const w=sin(PI*t);
        pts.push([16*sin(u)**3*w,(13*cos(u)-5*cos(2*u)-2*cos(3*u)-cos(4*u)+2)*w,6*cos(PI*t)]);
      }else if(index===4){
        const a=2*(i%80)/79-1,b=2*Math.floor(i/80)/39-1;
        pts.push([a,b,a*a-b*b]);
      }else pts.push([x,z-25,y]);
    }
    const size=Math.max(...pts.map(p=>Math.hypot(...p)));
    return clouds[index]=pts.map(p=>p.map(n=>n/size));
  }
  function sculpture(canvas,index){
    const pts=pointsFor(index),ctx=canvas.getContext('2d');
    const card=canvas.closest('.profile');
    const pointer={x:-500,y:-500,power:0,target:0};
    let visible=false,frame=0,time=0,last=0,transition=1,from=pts;
    function draw(){
      const dark=document.documentElement.dataset.theme==='dark';
      const colors=dark?['#9ccaf6','#edc278','#c0d8ff']:['#22385b','#bd7627','#396a86'];
      const {sin,cos}=Math;
      const pitch=[.62,.63,.48,.11,.86,.15][index]+.13*sin(time*.65);
      const yaw=index===3||index===5 ? .49*sin(time*.75):time*.28+.44;
      const ca=cos(yaw),sa=sin(yaw),cb=cos(pitch),sb=sin(pitch);
      const k=1-(1-transition)**3;
      const wave=sin(Math.PI*transition);
      ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,460,210);
      for(let i=0;i<pts.length;i++){
        const p=pts[i],q=from[i];
        const x=p[0]*k+q[0]*(1-k),y=p[1]*k+q[1]*(1-k),z=p[2]*k+q[2]*(1-k);
        const a=x*ca+z*sa,b=z*ca-x*sa,depth=y*sb+b*cb;
        const scale=([107,123,99,97,110,117][index])/(1-depth*.18);
        let px=230+a*scale+wave*47*sin(i*19),py=105-(y*cb-b*sb)*scale+wave*43*cos(i*17);
        const dx=px-pointer.x,dy=py-pointer.y,r=Math.sqrt(dx*dx+dy*dy);
        const force=Math.max(0,1-r/59)**2*pointer.power;
        if(force){
          const amount=(36+20*sin(i*7))*force/(r+1);
          px+=dx*amount+force*14*sin(i);py+=dy*amount+force*14*cos(i);
        }
        ctx.globalAlpha=Math.max(.18,Math.min(1,.59+depth*.46));
        ctx.fillStyle=colors[i%9===0||force>.22?1:i%4===0?2:0];
        const d=1.45+.54*depth;
        ctx.fillRect(px,py,d,d);
      }
    }
    function tick(now){
      if(now-last>=33){
        const dt=Math.min(.065,(now-last)/1000);last=now;
        time+=dt;transition=Math.min(1,transition+dt*1.25);
        pointer.power+=(pointer.target-pointer.power)*Math.min(1,dt*10);
        draw();
      }
      frame=requestAnimationFrame(tick);
    }
    function refresh(previous){
      cancelAnimationFrame(frame);
      const active=card.getAttribute('aria-hidden')==='false';
      if(active && Number.isInteger(previous) && previous!==index && moves()){
        from=pointsFor(previous);transition=0;
      }
      if(!active||!moves()){transition=1;pointer.target=pointer.power=0}
      draw();
      if(active && visible && moves() && !document.hidden)frame=requestAnimationFrame(tick);
    }
    function scatter(e){
      if(!moves()||card.getAttribute('aria-hidden')!=='false')return;
      const box=canvas.getBoundingClientRect();
      pointer.x=460*(e.clientX-box.left)/box.width;
      pointer.y=210*(e.clientY-box.top)/box.height;
      pointer.target=1;
    }
    canvas.onpointermove=canvas.onpointerdown=scatter;
    canvas.onpointerleave=canvas.onpointercancel=()=>pointer.target=0;
    card.closest('.card-deck').addEventListener('pointerup',()=>pointer.target=0);
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas);
    tasks.push(refresh);
    return refresh;
  }
  function stage(title,body){
    return '<div class="studio"><div class="sheet-back"><strong>'+title+'</strong><i></i><i></i><i></i></div><div class="float-panel">'+body+'</div></div>';
  }
  function options(buttons,change,start=0){
    const select=i=>{
      buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
      change(i);
    };
    buttons.forEach((b,i)=>b.onclick=()=>select(i));
    select(start);
    return select;
  }
  const group=names=>'<div class="pick">'+names.map(n=>'<button type="button">'+n+'</button>').join('')+'</div>';
  if($('#about')){
    const about=$('#about'),method=$('#method');
    const copy=about.querySelector('.body-copy').textContent;
    const roles=[
      ['建模','把问题写成变量与约束','拖动旋转，移入查看坐标，滑动调节频率。z = sin(kr²) exp(−0.1r²)，r² = x² + y²。'],
      ['编程','把想法变成可运行的实验','选择起点，点击节点作为终点，金线标出最短路径。拖动背景可旋转网络。'],
      ['写作','让结论经得起复核','左右滑动翻页，对照摘要、模型和结论，检查每一步是否有数据支持。']
    ];
    about.className='spread reverse';method.className='spread';
    about.innerHTML='<div><small>01　/　关于协会</small><h2>从好奇心开始</h2><p>'+copy+'。</p>'+group(roles.map(r=>r[0]))+'</div>'+stage('团队协作　/　分工笔记','<canvas width="920" height="420" aria-hidden="true"></canvas><div class="caption" aria-live="polite"></div>');
    const redraw=window.createRoles(about.querySelector('.float-panel'),moves,tasks);
    options(about.querySelectorAll('button'),i=>{
      redraw(i);
      about.querySelector('.caption').innerHTML='<b>'+roles[i][1]+'</b><p>'+roles[i][2]+'</p>';
    });
    const steps=[...method.querySelectorAll('article')].map(el=>[el.querySelector('h3').textContent,el.querySelector('p').textContent]);
    const notes=[
      ['确定变量','x ∈ { 0, 1, … , 10 }','把十亩地分给两种作物。甲种 x 亩，乙种 10 − x 亩。'],
      ['计算收益','P(x) = 2,000 + 100x　(x ≤ 6)','甲的销路上限是六亩。超过六亩后，每多种一亩甲，净收益减少 300 元。'],
      ['比较相邻方案','P(5) < P(6) > P(7)','五亩赚 2,500 元，六亩赚 2,600 元，七亩赚 2,300 元。试着拖动下一节的滑杆验证。']
    ];
    method.innerHTML='<div><small>02　/　建模路径</small><h2>十亩地的三步推演</h2><p></p>'+group(steps.map(s=>s[0]))+'<a class="jump" href="#start">动手验证 ↓</a></div>'+stage('案例推演　/　种植策略','<div class="case" aria-live="polite"></div>');
    options(method.querySelectorAll('button'),i=>{
      method.querySelector('p').textContent=steps[i][1]+'。';
      method.querySelector('.case').innerHTML='<b>0'+(i+1)+'　'+notes[i][0]+'</b><output>'+['甲 4 亩 · 乙 6 亩','甲 8 亩 · 净收益 2,000 元','甲 6 亩 · 净收益 2,600 元'][i]+'</output><div class="bars" tabindex="0" aria-label="用左右键查看分配方案">'+Array.from({length:11},(_,x)=>'<i class="'+(x===[4,8,6][i]?'hot':'')+'" style="height:'+(i===0?18+x*7:20+(x<=6?6+x:30-3*x)*6)+'%"><span>'+x+'</span></i>').join('')+'</div><strong>'+notes[i][1]+'</strong><p>'+notes[i][2]+'</p>';
    });
    const bars=method.querySelector('.case');
    const updateBar=x=>{
      const mode=[...method.querySelectorAll('.pick button')].findIndex(b=>b.getAttribute('aria-pressed')==='true');
      bars.querySelectorAll('i').forEach((bar,n)=>bar.classList.toggle('hot',n===x));
      const gain=x<=6?2000+100*x:2600-300*(x-6);
      bars.querySelector('output').value=mode===0?'甲 '+x+' 亩 · 乙 '+(10-x)+' 亩':'甲 '+x+' 亩 · 净收益 '+gain.toLocaleString('zh-CN')+' 元';
    };
    function probe(e){
      const bar=e.target.closest('.bars i');
      if(bar)updateBar(Number(bar.textContent));
    }
    bars.addEventListener('pointerover',probe);
    bars.addEventListener('click',probe);
    bars.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      const x=Number(bars.querySelector('.hot').textContent);
      updateBar(Math.min(10,Math.max(0,x+(e.key==='ArrowRight'?1:-1))));
    });
    const practice=$('#practice');
    practice.className='spread reverse';
    practice.innerHTML='<div><small>03　/　实践与竞赛</small><h2>用真题练习建模</h2><p>挑一份真题，先独立写下假设和求解步骤，再对照优秀论文检查思路。</p><a class="jump" href="training.html">全部资料 ↗</a>　<a class="jump" href="faculty.html">指导教师 ↗</a></div>'+stage('练习册　/　竞赛资料',group(['国赛','华数杯'])+'<div class="case"></div>');
    options(practice.querySelectorAll('button'),i=>{
      const base='training.html?competition='+(i?'mathcup':'ncmc')+'&kind=';
      practice.querySelector('.case').innerHTML='<b>'+(i?'“华数杯”大学生数学建模竞赛':'全国大学生数学建模竞赛')+'</b><a href="'+base+'problems#filters">01　历年真题 ↗</a><a href="'+base+'papers#filters">02　优秀论文 ↗</a>';
    });
    const join=$('.join-card');
    join.insertAdjacentHTML('afterbegin',group(['加入协会','咨询组队','学习交流']));
    options(join.querySelectorAll('button'),i=>{
      const topic=join.querySelectorAll('button')[i].textContent;
      join.querySelector('.consult').textContent=['介绍你的兴趣方向和想参加的活动。','写明目标赛事、擅长的分工和可合作的时间。','附上题目、已尝试的方法和具体疑问。'][i]+'　'+mail;
      join.querySelector('a').href='mailto:'+mail+'?subject='+encodeURIComponent(topic);
    });
  }
  if($('.faculty-grid')){
    const roster=$('.faculty-roster');
    const cards=[...roster.querySelectorAll('article')];
    const total=cards.length;
    const names=cards.map(c=>c.querySelector('h2').textContent);
    const deck=roster.querySelector('.faculty-grid');
    deck.className='card-deck';
    deck.tabIndex=0;
    deck.setAttribute('role','region');
    deck.setAttribute('aria-label','教师名片，可拖动或按左右方向键切换');
    roster.querySelector('.roster-heading').remove();
    $('.inner-title p').textContent='左右拖动抽换名片，也可以点选两侧卡片。';
    deck.insertAdjacentHTML('afterend','<div class="deck-controls"><button aria-label="上一位">←</button><div class="deck-names"></div><button aria-label="下一位">→</button></div><div class="deck-count" aria-live="polite"></div>');
    let current=0,drag=null;
    const redraw=[];
    const buttons=cards.map((card,i)=>{
      card.className='profile';
      const rank=card.querySelector('.teacher-info p').textContent;
      card.innerHTML='<div class="folio">∑　数学建模协会 <span>0'+(i+1)+' / 06</span></div><canvas width="920" height="420" aria-hidden="true"></canvas><div class="byline"><h2>'+names[i]+'</h2><span>'+rank+'</span></div><div class="signature">指导教师　·　FACULTY</div>';
      card.style.setProperty('--tone',['#dce7fe','#c6e9e3','#f7dfce','#e0dcfa','#f6e6bd','#cfe5f6'][i]);
      redraw.push(sculpture(card.querySelector('canvas'),i));
      const b=document.createElement('button');
      b.textContent=names[i];b.onclick=()=>select(i);
      $('.deck-names').append(b);
      return b;
    });
    function position(delta=0){
      cards.forEach((card,i)=>{
        const offset=((i-current+total+2)%total)-2;
        const d=offset+delta;
        const distance=Math.abs(d);
        card.style.setProperty('--d',d);
        card.style.setProperty('--dist',distance);
        card.style.zIndex=String(30-Math.round(distance*10));
        card.style.opacity=String(Math.max(0,Math.min(1,3-distance)));
        card.style.pointerEvents=distance>=2.95?'none':'auto';
      });
    }
    function select(i){
      const previous=current;
      current=(i+total)%total;
      position();
      buttons.forEach((b,n)=>{
        b.setAttribute('aria-pressed',String(n===current));
        cards[n].setAttribute('aria-hidden',String(n!==current));
        redraw[n](previous);
      });
      $('.deck-count').textContent='0'+(current+1)+'　/　06　 ·　'+names[current]+'　 ·　'+particleForms[current];
    }
    const step=d=>select(current+d);
    $('.deck-controls>button:first-child').onclick=()=>step(-1);
    $('.deck-controls>button:last-child').onclick=()=>step(1);
    deck.onkeydown=e=>{
      if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
    };
    deck.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      const index=cards.indexOf(e.target.closest('.profile'));
      drag={id:e.pointerId,x:e.clientX,index};
      deck.setPointerCapture(e.pointerId);
      deck.classList.add('pulling');
    };
    deck.onpointermove=e=>{
      if(!drag||e.pointerId!==drag.id)return;
      const dx=e.clientX-drag.x;
      position(Math.max(-.94,Math.min(.94,dx/(cards[0].offsetWidth*.63))));
    };
    function finish(e){
      if(!drag||drag.id!==e.pointerId)return;
      const {x,index}=drag;
      drag=null;
      deck.classList.remove('pulling');
      const dx=e.clientX-x;
      if(e.type!=='pointerup')position();
      else if(Math.abs(dx)>Math.min(60,deck.clientWidth*.1))step(dx<0?1:-1);
      else if(Math.abs(dx)<8 && index>=0)select(index);
      else position();
    }
    deck.onpointerup=deck.onpointercancel=deck.onlostpointercapture=finish;
    select(0);
  }
  document.querySelectorAll('.studio,.plot,.join-card,.template-feature,.filters').forEach(el=>{
    const reset=()=>{el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')};
    el.addEventListener('pointermove',e=>{
      if(!moves()||e.buttons||e.pointerType==='touch')return;
      const r=el.getBoundingClientRect();
      el.style.setProperty('--rx',(0.5-(e.clientY-r.top)/r.height)*7+'deg');
      el.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*9+'deg');
    });
    el.addEventListener('pointerleave',reset);tasks.push(reset);
  });
  const refresh=()=>tasks.forEach(fn=>fn());
  window.addEventListener('themechange',refresh);
  document.addEventListener('visibilitychange',refresh);
  reduced.addEventListener('change',refresh);
  $('.motion-toggle').addEventListener('click',refresh);
})();