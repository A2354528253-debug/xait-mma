// Shared orthographic camera for the WebGL surface and its projected overlays.
window.createRoles=function(panel,moves,tasks){
  panel.innerHTML=`<div class="role-view">
    <canvas class="field3d" width="960" height="540" aria-hidden="true"></canvas>
    <canvas class="role-plot" width="960" height="540" aria-label="交互图形"></canvas>
    <output class="readout"></output>
    <div class="manuscript" hidden><article></article></div>
    </div><div class="role-controls"></div><div class="caption" aria-live="polite"></div>`;
  const get=s=>panel.querySelector(s);
  const canvas=get('.role-plot'),ctx=canvas.getContext('2d'),field=get('.field3d'),paper=get('.manuscript');
  const tools=get('.role-controls'),readout=get('.readout');
  const camera=new THREE.OrthographicCamera(-5.6,5.6,3.15,-3.15,.1,100);
  const scene=new THREE.Scene(), root=new THREE.Group();
  scene.add(root);
  camera.position.z=14;
  const geo=new THREE.PlaneGeometry(6,6,60,60);
  const mat=new THREE.MeshPhongMaterial({side:THREE.DoubleSide,shininess:18,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
  const surface=new THREE.Mesh(geo,mat);
  root.add(surface);
  const light=new THREE.DirectionalLight(0xffffff,1.85);light.position.set(-4,4,8);
  scene.add(light,new THREE.AmbientLight(0xffffff,1.5));
  let renderer=null;
  try{
    if(field.getContext('webgl2')||field.getContext('webgl')){
      renderer=new THREE.WebGLRenderer({canvas:field,alpha:true,antialias:true});
      renderer.setSize(960,540,false);
    }
  }catch{renderer=null}
  field.dataset.render=renderer?'webgl':'canvas';
  let growth=0,role=0,t=0,visible=false,last=0,frame=0,az=-.48,el=-.91,zoom=1,frequency=1;
  let hovered=null,start=0,end=6,page=0,turnX,drag=null,pinch=0,ink,gold,fill;
  const contacts=new Map();
  const {sin,cos,exp}=Math;
  const height=(x,y)=>sin(frequency*(x*x+y*y))*exp(-.1*(x*x+y*y));
  function rebuild(){
    const attr=geo.attributes.position;
    for(let i=0;i<attr.count;i++)attr.setZ(i,height(attr.getX(i),attr.getY(i)));
    attr.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
  }
  rebuild();
  const vector=new THREE.Vector3();
  function project(x,y,z){
    vector.set(x,y,z).applyMatrix4(root.matrixWorld).project(camera);
    return [(1+vector.x)*240,(1-vector.y)*135,vector.z];
  }
  function line(points,color=ink,alpha=.45,width=1){
    ctx.beginPath();
    points.forEach(([x,y])=>ctx.lineTo(x,y));
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.globalAlpha=alpha;ctx.stroke();
  }
  function dot([x,y],r,c){
    ctx.beginPath();ctx.globalAlpha=1;ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=c;ctx.fill();
  }
  function drawSurface(){
    if(renderer)renderer.render(scene,camera);
    // A projected wire grid also works without hardware acceleration.
    for(let i=0;i<=30;i++){
      const v=i/5-3;
      for(let axis=0;axis<2;axis++){
        const points=[];
        for(let j=0;j<=60;j++){
          const u=j/10-3,x=axis?u:v,y=axis?v:u;
          points.push(project(x,y,height(x,y)));
        }
        line(points,ink,renderer ? .29:.45,.82);
      }
    }
    const y=hovered?hovered.y:1.65*sin(t);
    const slice=[];
    for(let j=0;j<=120;j++){
      const x=j/20-3;slice.push(project(x,y,height(x,y)));
    }
    line(slice,gold,1,2.3);
    const origin=project(-3,-3,0);
    for(const [label,x,y,z] of [['x',3.2,-3,0],['y',-3,3.2,0],['z',-3,-3,1.7]]){
      const p=project(x,y,z);line([origin,p],ink,.7,1.3);
      ctx.globalAlpha=1;ctx.fillStyle=ink;ctx.font='italic 15px Georgia';ctx.fillText(label,p[0]+3,p[1]);
    }
    if(hovered){
      const p=project(hovered.x,y,height(hovered.x,y));
      dot(p,6,ink);dot(p,3.4,gold);
    }
  }
  const nodes=[[-4,0,.2],[-2.2,1.72,.7],[-2.4,-1.58,-.3],[0,.26,-.5],[2,1.6,.5],[2.2,-1.5,.2],[4,0,-.2]];
  const edges=[[0,1,2],[0,2,5],[1,2,2],[1,3,3],[1,4,8],[2,3,4],[2,5,3],[3,4,2],[3,5,1],[4,6,2],[5,6,5]];
  let projected=[],path=[];
  const name=i=>'ABCDEFG'[i];
  function route(){
    const d=nodes.map(()=>Infinity),prev=[],done=new Set();d[start]=0;
    for(let j=0;j<nodes.length;j++){
      const a=nodes.map((_,i)=>i).filter(i=>!done.has(i)).sort((x,y)=>d[x]-d[y])[0];done.add(a);
      for(const [x,y,w] of edges){
        if(a!==x&&a!==y)continue;
        const b=x+y-a;
        if(d[a]+w<d[b]){d[b]=d[a]+w;prev[b]=a}
      }
    }
    path=[];
    for(let a=end;a!==undefined;a=prev[a])path.unshift(a);
    readout.textContent=path.map(name).join(' → ')+'　距离 '+d[end];
  }
  function network(){
    projected=nodes.map(p=>project(...p));
    for(const [a,b,w] of edges){
      const A=projected[a],B=projected[b];
      const active=path.includes(a)&&path.includes(b)&&Math.abs(path.indexOf(a)-path.indexOf(b))===1;
      line([A,B],active?gold:ink,active?1:.38,active?3:1.4);
      const k=(t*.5+a*.33)%1;
      dot([A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k],active?3:1.8,active?gold:ink);
      ctx.font='13px monospace';ctx.fillStyle=ink;ctx.fillText(w,(A[0]+B[0])/2+3,(A[1]+B[1])/2-7);
    }
    projected.forEach((p,i)=>{
      dot(p,14+(hovered===i?4:0),i===end||i===start?gold:ink);
      ctx.fillStyle=fill;ctx.font='bold 15px Arial';ctx.fillText(name(i),p[0]-5,p[1]+5);
    });
  }
  function draw(){
    if(role===2)return;
    camera.zoom=zoom;camera.updateProjectionMatrix();camera.updateMatrixWorld();
    root.scale.z=role===0?Math.max(.001,growth):1;
    root.rotation.set(el,0,az+(role===1 ? .07*sin(t):0),'XYZ');root.updateMatrixWorld();
    ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,480,270);
    if(role===0)drawSurface();else network();
  }
  function animate(now){
    if(now-last>=42){const dt=Math.min(75,now-last)/1000;t+=dt;growth=Math.min(1,growth+dt*1.15);last=now;draw()}
    frame=requestAnimationFrame(animate);
  }
  function refresh(){
    const style=getComputedStyle(panel);
    ink=style.getPropertyValue('--navy').trim();gold=style.getPropertyValue('--orange').trim();fill=style.getPropertyValue('--paper-bright').trim();
    mat.color.set(document.documentElement.dataset.theme==='dark'?'#375c86':'#dbe8fa');
    if(!moves())growth=1;
    cancelAnimationFrame(frame);draw();
    if(visible && !document.hidden && moves() && role!==2)frame=requestAnimationFrame(animate);
  }
  const pos=e=>{
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left)/r.width*480,(e.clientY-r.top)/r.height*270];
  };
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const ray=new THREE.Raycaster();
  function inspect(p){
    if(role===1){hovered=projected.findIndex(q=>distance(q,p)<23);return}
    ray.setFromCamera(new THREE.Vector2(p[0]/240-1,1-p[1]/135),camera);
    const hit=ray.intersectObject(surface,false)[0];
    hovered=hit?root.worldToLocal(hit.point):null;
    readout.textContent=hovered?[hovered.x,hovered.y,height(hovered.x,hovered.y)].map(v=>Math.abs(v)<.005?'0.00':v.toFixed(2)).join(' , '):'';
  }
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  canvas.onpointerdown=e=>{
    const p=pos(e);contacts.set(e.pointerId,p);canvas.setPointerCapture(e.pointerId);
    if(contacts.size===1){drag={p,az,el};inspect(p)}
    else{drag=null;pinch=distance(...contacts.values())}
  };
  canvas.onpointermove=e=>{
    const p=pos(e);
    if(contacts.has(e.pointerId))contacts.set(e.pointerId,p);
    if(contacts.size===2){
      const d=distance(...contacts.values());
      zoom=clamp(zoom*d/Math.max(1,pinch),.68,1.65);pinch=d;
    }else if(drag&&distance(drag.p,p)>4){
      drag.moved=true;hovered=null;
      if(!role)readout.textContent='';
      az=drag.az+(p[0]-drag.p[0])*.012;el=clamp(drag.el+(p[1]-drag.p[1])*.01,-1.5,1.5);
    }else inspect(p);
    draw();
  };
  canvas.onpointerup=e=>{
    if(role===1&&drag&&!drag.moved){
      inspect(pos(e));if(hovered>=0){end=hovered;route()}
    }
    contacts.delete(e.pointerId);drag=null;draw();
  };
  canvas.onpointercancel=e=>{contacts.delete(e.pointerId);drag=null};
  canvas.onpointerleave=()=>{hovered=null;if(!role)readout.textContent='';draw()};
  canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey)return;
    const value=clamp(zoom-e.deltaY*.0008,.68,1.65);
    if(zoom!==value){e.preventDefault();zoom=value;draw()}
  },{passive:false});
  const pages=[
    ['摘要','十亩地的种植策略','在有限需求下分配土地，用两种作物的净收益比较不同方案。','10 亩土地　·　2 种作物'],
    ['模型建立','确定分段收益','设甲种植面积为 x 亩，乙为 10 − x 亩。甲超过六亩后，超出部分每亩亏损 100 元。','P(x) = 2000 + 100x − 400 max(0, x−6)'],
    ['结果分析','六亩甲，四亩乙','比较相邻方案可见，甲从六亩增加到七亩时，总收益会下降 300 元。','P(6) = 2,600 元']
  ];
  function showPage(i){
    page=(i+3)%3;
    const [label,title,body,formula]=pages[page];
    const article=paper.querySelector('article');
    article.innerHTML='<small>0'+(page+1)+'　/　'+label+'</small><h4>'+title+'</h4><p>'+body+'</p><b>'+formula+'</b><div class="miniYield">'+Array.from({length:11},(_,j)=>'<i style="height:'+(j<7?30+11*j:96-(j-6)*20)+'%"></i>').join('')+'</div>';
    if(moves())article.querySelector("b").animate([{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0)"}],{duration:550,delay:200,fill:"backwards"});
    if(moves())article.animate([{transform:'translateX(24px) rotateY(-22deg)',opacity:.2},{transform:'none',opacity:1}],{duration:380});
    tools.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===page));
  }
  paper.onpointerdown=e=>{turnX=e.clientX;paper.setPointerCapture(e.pointerId)};
  paper.onpointerup=e=>{if(Math.abs(turnX-e.clientX)>28)showPage(page+(turnX>e.clientX?1:-1))};
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(panel);
  tasks.push(refresh);
  return i=>{
    role=i;growth=moves()?0:1;hovered=null;zoom=1;az=i===1?0:-.48;el=i===1?-.28:-.91;
    field.hidden=role!==0;canvas.hidden=role===2;paper.hidden=role!==2;
    readout.textContent='';
    if(!i){
      tools.innerHTML='<label>频率 k <input type="range" min=".35" max="1.4" step=".01" value="'+frequency+'"><output>'+frequency.toFixed(2)+'</output></label><button>复位</button>';
      tools.querySelector('input').oninput=e=>{frequency=+e.target.value;tools.querySelector('output').value=frequency.toFixed(2);rebuild();draw()};
    }else if(i===1){
      tools.innerHTML='<label>起点 <select>'+nodes.map((_,j)=>'<option value="'+j+'">'+name(j)+'</option>').join('')+'</select></label><button>复位</button>';
      tools.querySelector('select').value=start;
      tools.querySelector('select').onchange=e=>{start=+e.target.value;route();draw()};route();
    }else{
      tools.innerHTML=pages.map(a=>'<button>'+a[0]+'</button>').join('');
      tools.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>showPage(j));showPage(page);
    }
    if(i!==2)tools.querySelector('button').onclick=()=>{az=i===1?0:-.48;el=i===1?-.28:-.91;zoom=1;draw()};
    refresh();
  };
};
