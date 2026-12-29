(() => {
const $=s=>document.querySelector(s), svg=$('#chart'), pi=Math.PI;
const models=[
 ['descent','梯度下降','∇','数值优化','沿负梯度方向移动，步长由学习率决定。比较不同起点和步长对收敛的影响。',String.raw`x_{t+1}=x_t-\alpha\nabla f(x_t)`,'α 学习率|∇f 目标函数梯度|t 迭代轮数','可用于参数估计。非凸函数可能收敛到局部极小点，步长过大可能发散。','拖动旋转曲面，点击网格选起点，滚轮缩放。右下角显示目标值变化。'],
 ['fit','最小二乘法','ŷ','回归分析','寻找使竖直残差平方和最小的直线。拖动离群点，观察拟合斜率的变化。',String.raw`\min_{a,b}\sum_i (y_i-a x_i-b)^2`,'a 斜率|b 截距|R² 决定系数|MSE 均方误差','用于近似线性关系，对离群值敏感。虚线表示残差。','点击空白处添加点，拖动圆点修改数据。可导入两列 x,y 的 CSV。'],
 ['cluster','K-Means 聚类','μ','无监督学习','将样本分配给最近的中心，再用每组样本的均值更新中心，直到中心不再变化。',String.raw`J=\sum_j\sum_{x\in C_j}\|x-\mu_j\|^2`,'K 聚类数量|μⱼ 第 j 组均值|J 簇内平方和','用于分群与压缩。应注意量纲差异和初始化的影响，空簇保留原中心。','拖动菱形中心，点击空白处添加样本。可导入两列 x,y 的 CSV。'],
 ['swarm','粒子群优化','φ','智能优化','粒子结合惯性、个体最优与群体最优调整速度。金色标记为目前找到的最优解。',String.raw`\begin{aligned}v'&=wv+c_1r_1(p-x)\\&\quad+c_2r_2(g-x)\\x'&=x+v'\end{aligned}`,'w 惯性权重|p 个体最优|g 群体最优|r₁,r₂ 独立均匀随机数','适合无梯度搜索，不能保证找到全局最优。两个学习因子默认均为 1.45。','拖动旋转，滚轮缩放。点击网格在该处重新布置粒子，右下角显示最优值。'],
 ['path','Dijkstra 最短路径','↝','图论','每步确定一个距起点最近的未访问节点，尝试经它缩短到邻居的距离。','d_v\\gets\\min(d_v,d_u+w_{uv})','dᵥ 暂定距离|wᵤᵥ 边权','用于非负权网络。这里用节点间的直线距离作为边权，显示值四舍五入。','拖动节点改变边长，点选节点依次指定起点、终点。金色线段表示最终路径。'],
 ['monte','蒙特卡洛模拟','π','随机模拟','在边长为 2 的正方形内均匀投点。单位圆内的点数占比趋近于圆面积与正方形面积之比。',String.raw`\widehat{\pi}=4\frac{N_{\rm in}}{N}`,'N 总采样数|Nᵢₙ 圆内采样数','适合随机积分估计。增加样本量通常能减小波动，误差不会逐步单调下降。','点击圆盘增加一批样本，移动鼠标检查坐标。右侧为 π 估计值历史。']
];
const names=['二次函数','Rosenbrock','Rastrigin','Himmelblau'];
const funcs=[(x,y)=>x*x+2*y*y,(x,y)=>(1-x)**2+100*(y-x*x)**2,(x,y)=>20+x*x+y*y-10*(Math.cos(2*pi*x)+Math.cos(2*pi*y)),(x,y)=>(x*x+y-11)**2+(x+y*y-7)**2];
const equations=['x² + 2y²','(1 − x)² + 100(y − x²)²','20 + x² + y² − 10(cos 2πx + cos 2πy)','(x² + y − 11)² + (x + y² − 7)²'];
let m,s,timer,turn=-.62,tilt=.53,zoom=1,drag,ink,gold,muted,bg,colors,geom='',tab=0;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const random=()=>Math.random()*2-1;
const fmt=x=>Number.isFinite(x)?Number(x.toPrecision(5)).toString():'—';
const fun=p=>funcs[s.f](...p);
const letter=n=>'ABCDEFG'[n];
function setup(){
 drag=null;
 stop();turn=-.62;tilt=.53;zoom=1;
 s={n:0,done:false,f:m===3?2:0,alpha:.13,k:3,w:.68,batch:100,limit:10000,start:0,end:6,next:'start',history:[]};
 s.l=[0,0];s.h=[10,10];
 if(m===1)s.points=[[1,2],[2,2.7],[3,4.2],[4,3.4],[5,5.8],[6,5.4],[7,7.7],[8,7.2],[9,8.5]];
 if(m===2)s.points=Array.from({length:72},(_,i)=>[[2.3,3],[5,7.5],[7.7,3.7]][i%3].map(v=>v+1.45*random()));
 if(m===4){s.points=[[1,5],[3,8],[3,2],[5,5],[7,8],[7,2],[9,5]];s.edges=['01','02','13','14','23','25','34','35','36','46','56'].map(pair=>[...pair].map(Number))}
 restart();controls();
}
function restart(seed){
 stop();s.done=false;s.n=0;s.history=[];s.msg='';
 if(m===0||m===3){
  s.bound=[3,2,3,5][s.f];
  if(!m){s.p=seed||[[2.4,-1.7],[-1.2,1],[1.6,-1.8],[-.4,1]][s.f];s.trail=[s.p];s.history=[fun(s.p)]}
  else {
   s.particles=Array.from({length:32},()=>{const p=[0,1].map(j=>clamp((seed?.[j]??0)+random()*s.bound*(seed ? .35 : 1),-s.bound,s.bound));return {p,v:[0,0],best:p}});
   s.g=s.particles.map(d=>d.p).sort((a,b)=>fun(a)-fun(b))[0];s.history=[fun(s.g)];
  }
 }
 if(m===2){
  const pool=s.points.slice();s.centers=Array.from({length:s.k},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0].slice());
 }
 if(m===4){s.d=s.points.map(()=>Infinity);s.d[s.start]=0;s.prev=[];s.seen=new Set()}
 if(m===5){s.points=[];s.hit=0}
 draw();
}
function assign(p){let best=0;s.centers.forEach((c,i)=>{if(dist(p,c)<dist(p,s.centers[best]))best=i});return best}
function step(){
 if(s.done)return;
 s.n++;
 if(!m){
  const h=1e-5, [x,y]=s.p, f=funcs[s.f];
  const g=[(f(x+h,y)-f(x-h,y))/(2*h),(f(x,y+h)-f(x,y-h))/(2*h)];
  const p=s.p.map((v,i)=>v-s.alpha*g[i]);
  if(p.some(v=>Math.abs(v)>s.bound)){s.msg='超出显示范围，请减小步长或更换起点';s.done=true}
  else {s.p=p;s.trail.push(p);s.history.push(fun(p));s.done=Math.hypot(...g)<1e-5||s.n>=2000}
 }
 if(m===2){
  const ids=s.points.map(assign);
  const next=s.centers.map((c,j)=>{
   const group=s.points.filter((_,i)=>ids[i]===j);
   return group.length?[0,1].map(d=>group.reduce((a,p)=>a+p[d],0)/group.length):c;
  });
  s.done=next.every((c,i)=>dist(c,s.centers[i])<1e-7)||s.n>=200;
  s.centers=next;
 }
 if(m===3){
  for(const d of s.particles){
   d.v=d.v.map((v,i)=>s.w*v+1.45*Math.random()*(d.best[i]-d.p[i])+1.45*Math.random()*(s.g[i]-d.p[i]));
   d.p=d.p.map((v,i)=>clamp(v+d.v[i],-s.bound,s.bound));
   if(fun(d.p)<fun(d.best))d.best=d.p;
   if(fun(d.best)<fun(s.g))s.g=d.best;
  }
  s.history.push(fun(s.g));s.done=s.n>=250;
 }
 if(m===4){
  const u=s.d.map((_,j)=>j).filter(j=>!s.seen.has(j)).sort((a,b)=>s.d[a]-s.d[b])[0];
  s.seen.add(u);s.done=u===s.end;
  for(const edge of s.edges)if(edge.includes(u)){
   const v=edge[0]+edge[1]-u, d=s.d[u]+dist(s.points[u],s.points[v]);
   if(d<s.d[v]){s.d[v]=d;s.prev[v]=u}
  }
 }
 if(m===5){
  const count=Math.min(s.batch,s.limit-s.points.length);
  for(let i=0;i<count;i++){const p=[random(),random()];s.points.push(p);if(Math.hypot(...p)<=1)s.hit++}
  s.history.push(s.hit*4/s.points.length);s.done=s.points.length>=s.limit;
 }
 if(s.done)stop();draw();
}
function stop(){clearInterval(timer);timer=null;$('#run').textContent='▶ 运行'}
function play(){
 if(timer){stop();return}
 if(s.done)restart();
 timer=setInterval(step,[88,0,590,92,600,110][m]);$('#run').textContent='Ⅱ 暂停';step();
}
function path(points,c=ink,w=1,fill='none',extra=''){
 geom+='<path d="M'+points.map(p=>p.map(x=>x.toFixed(2)).join(',')).join('L')+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'" '+extra+'/>';
}
function dot([x,y],r,c=ink,outline=bg){
 geom+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+outline+'" stroke-width="1.4"/>';
}
function text([x,y],label,color=muted,size=13,align='middle'){
 geom+='<text x="'+x+'" y="'+y+'" fill="'+color+'" text-anchor="'+align+'" font-family="Arial, sans-serif" font-size="'+size+'">'+label+'</text>';
}
function stats(...pairs){$('#stats').innerHTML=pairs.map(([label,value])=>'<div><small>'+label+'</small><b>'+value+'</b></div>').join('')}
function graph(history,x,y,w,h){
 if(!history.length)return;
 const lo=Math.min(...history),hi=Math.max(...history);
 path([[x,y],[x,y+h],[x+w,y+h]],muted,1);
 const points=history.map((v,i)=>[x+w*i/Math.max(1,history.length-1),y+h-4-(h-8)*(v-lo)/(hi-lo||1)]);
 path(points,gold,2);dot(points.at(-1),3,gold);
 text([x,y-12],fmt(hi),ink,12,'start');text([x,y+h+16],fmt(lo),muted,12,'start');
}
function surface(){
 const b=s.bound,n=30,mesh=[],scale=[26,4000,55,900][s.f];
 // Orthographic projection with depth-sorted surface cells.
 const project=([x,y])=>{
  const a=(x*Math.cos(turn)-y*Math.sin(turn))/b,d=(x*Math.sin(turn)+y*Math.cos(turn))/b;
  const z=Math.log1p(12*fun([x,y])/scale)/Math.log(13);
  return [277+zoom*164*a,210+zoom*(d*108*Math.sin(tilt)-z*125*Math.cos(tilt)),d,z];
 };
 const xy=(x,y)=>project([x,y]).slice(0,2);
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const x=b*(2*i/n-1),y=b*(2*j/n-1),h=2*b/n;
  const verts=[[x,y],[x+h,y],[x+h,y+h],[x,y+h]].map(project);
  mesh.push({x:x+h/2,y:y+h/2,z:verts.reduce((a,v)=>a+v[3],0)/4,depth:verts.reduce((a,v)=>a+v[2],0),points:verts.map(v=>v.slice(0,2))})
 }
 mesh.sort((a,b)=>a.depth-b.depth);
 for(const cell of mesh){
  const shade=clamp(cell.z,0,1);
  const col='hsl('+(210+18*shade)+',42%,'+(s.dark?21+32*shade:96-31*shade)+'%)';
  path([...cell.points,cell.points[0]],s.dark?'#89abc6':'#577494',.55,col,'stroke-opacity=".66" data-x="'+cell.x+'" data-y="'+cell.y+'"');
 }
 geom+='<g pointer-events="none">';
 if(!m){
  path(s.trail.map(p=>xy(...p)),gold,3);
  dot(xy(...s.trail[0]),4,ink);dot(xy(...s.p),7,gold);
 }else{
  for(const d of s.particles){path([xy(...d.p),xy(...d.best)],muted,1);dot(xy(...d.best),2.5,gold);dot(xy(...d.p),4,ink)}
  dot(xy(...s.g),8,gold);
 }
 const p=m?s.g:s.p;
 text([18,25],names[s.f]+'   ·   对数高度',muted,13,'start');
 text([623,24],m?'粒子与历史最优位置':'起点 → 当前位置',ink,12,'end');
 geom+='<rect x="471" y="216" width="162" height="115" rx="9" fill="'+bg+'" fill-opacity=".93"/>';
 text([551,235],m?'最优值':'目标值',muted,13);
 graph(s.history,485,262,134,46);
 geom+='</g>';
 stats(['迭代',s.n],['位置',p.map(v=>v.toFixed(3)).join(', ')],['目标值',fmt(fun(p))]);
}
function bounds(){
 const lo=[],hi=[];
 for(let i=0;i<2;i++){
  let a=Math.min(...s.points.map(p=>p[i])),b=Math.max(...s.points.map(p=>p[i]));
  const pad=(b-a||1)*.12;lo.push(a-pad);hi.push(b+pad);
 }
 s.l=lo;s.h=hi;
}
const map=([x,y])=>[43+564*(x-s.l[0])/(s.h[0]-s.l[0]),301-270*(y-s.l[1])/(s.h[1]-s.l[1])];
const unmap=([x,y])=>[clamp((x-43)/564,0,1),clamp((301-y)/270,0,1)].map((v,i)=>v*(s.h[i]-s.l[i])+s.l[i]);
function grid(){
 for(let j=0;j<=10;j++){
  const x=43+56.4*j,y=301-27*j;
  path([[x,31],[x,301]],muted,.6,'none','opacity=".23"');path([[43,y],[607,y]],muted,.6,'none','opacity=".23"');
  if(j%2===0){text([x,322],Number(unmap([x,y])[0].toPrecision(3)));text([36,y+4],Number(unmap([x,y])[1].toPrecision(3)),muted,11,'end')}
 }
}
function fit(){
 const n=s.points.length,mean=i=>s.points.reduce((a,p)=>a+p[i],0)/n;
 const x=mean(0),y=mean(1),sum=f=>s.points.reduce((a,[u,v])=>a+f(u,v),0);
 const xx=sum(u=>(u-x)**2),yy=sum((u,v)=>(v-y)**2);
 if(xx>0){
  const a=sum((u,v)=>(u-x)*(v-y))/xx,b=y-a*x,err=sum((u,v)=>(v-a*u-b)**2);
  geom+='<g clip-path="url(#clip)">';
  for(const p of s.points){
   const [x,y]=map(p), q=map([p[0],p[0]*a+b]);
   const size=Math.abs(q[1]-y);
   if(s.squares)geom+='<rect x="'+x+'" y="'+Math.min(y,q[1])+'" width="'+size+'" height="'+size+'" fill="'+gold+'" opacity=".18"/>';
   path([[x,y],q],gold,1.3,'none','stroke-dasharray="4 4"');
  }
  path([s.l[0],s.h[0]].map(u=>map([u,u*a+b])),ink,2.7);
  geom+='</g>';
  text([43,21],'ŷ = '+fmt(a)+'x '+(b<0?'−':'+')+' '+fmt(Math.abs(b)),ink,15,'start');
  stats(['样本数',n],['R²',yy?fmt(1-err/yy):'未定义'],['MSE',fmt(err/n)]);
 }else stats(['样本数',n],['拟合条件','横坐标相同'],['斜率','未定义'] );
 s.points.forEach(p=>dot(map(p),5,gold));
}
function cluster(){
 let cost=0;
 for(const p of s.points){
  const j=assign(p),c=s.centers[j];cost+=dist(p,c)**2;
  path([map(p),map(c)],colors[j],.85,'none','opacity=".25"');dot(map(p),4.6,colors[j]);
 }
 s.centers.forEach((c,i)=>{const [x,y]=map(c);path([[x,y-10],[x+10,y],[x,y+10],[x-10,y],[x,y-10]],ink,2,colors[i])});
 stats(['迭代',s.n],['样本数',s.points.length],['簇内平方和',fmt(cost)]);
}
function network(){
 const route=[];if(s.done)for(let v=s.end;v!==undefined;v=s.prev[v])route.unshift(v);
 for(const [a,b] of s.edges){
  const p=map(s.points[a]),q=map(s.points[b]);
  const on=route.includes(a)&&Math.abs(route.indexOf(a)-route.indexOf(b))===1&&route.includes(b);
  path([p,q],on?gold:muted,on?4:1.2);
  text([(p[0]+q[0])/2,(p[1]+q[1])/2-6],dist(s.points[a],s.points[b]).toFixed(2),ink);
 }
 s.points.forEach((p,i)=>{
  const q=map(p);dot(q,16,i===s.start||i===s.end?gold:s.seen.has(i)?ink:bg,ink);
  text([q[0],q[1]+5],letter(i),i===s.start||i===s.end||s.seen.has(i)?bg:ink,15);
 });
 stats(['已确定节点',s.seen.size],['路径',route.map(letter).join('→')||'计算中'],['最短距离',s.done?fmt(s.d[s.end]):'—'] );
}
function monte(){
 path([[52,25],[340,25],[340,313],[52,313],[52,25]],muted);
 dot([196,169],144,'none',ink);
 const dots=['',''];
 for(const [x,y] of s.points.slice(-5000))dots[+(x*x+y*y>1)]+='M'+(196+144*x).toFixed(1)+' '+(169-144*y).toFixed(1)+'h.1';
 dots.forEach((d,i)=>{if(d)geom+='<path d="'+d+'" stroke="'+(i?gold:ink)+'" stroke-width="2.6" stroke-linecap="round" opacity=".72"/>'});
 text([490,55],'π 估计值',ink,16);graph(s.history,385,97,211,145);
 text([490,292],'显示最近 5,000 个投点');
 stats(['采样数',s.points.length],['圆内点数',s.hit],['π 估计值',fmt(s.history.at(-1))]);
}
function draw(){
 s.dark=document.documentElement.dataset.theme==='dark';
 [ink,gold,muted,bg]=s.dark?['#c2dcff','#ffc077','#95a9bd','#192939']:['#24395d','#bf7018','#65738a','#ffffff'];
 colors=['#358bb4','#d18c34','#8a72ce','#22967a','#d05d77','#79892b'];
 geom='<rect width="640" height="338" fill="'+bg+'"/><defs><clipPath id="clip"><rect x="43" y="31" width="564" height="270"/></clipPath></defs>';
 if([1,2,4].includes(m))grid();
 [surface,fit,cluster,surface,network,monte][m]();
 svg.innerHTML=geom;
 $('#state').textContent=s.msg||(s.done?'已完成':timer?'运行中':m===4?'点选'+(s.next==='start'?'起点':'终点'):'');
 $('#step').disabled=s.done;
 $('#run').textContent=timer?'Ⅱ 暂停':s.done?'↻ 重跑':'▶ 运行';
}
function controls(){
 const root=$('#params');root.replaceChildren();
 function range(name,key,min,max,step,change){
  const label=document.createElement('label');label.textContent=name;
  const inputs=['range','number'].map(type=>{
   const input=document.createElement('input');
   Object.assign(input,{type,min,max,step,value:s[key]});input.setAttribute('aria-label',name);
   label.append(input);return input;
  });
  inputs.forEach(input=>input.addEventListener(input.type==='range'?'input':'change',()=>{
   const val=Number.isFinite(input.valueAsNumber)?input.valueAsNumber:s[key];
   inputs[0].value=clamp(val,min,max);s[key]=inputs[0].valueAsNumber;inputs[1].value=s[key];
   change?.();
  }));
  root.append(label);
 }
 function select(label,options,val,fn){
  const el=document.createElement('select');el.setAttribute('aria-label',label);
  options.forEach((v,i)=>el.add(new Option(v,i)));el.value=val;
  el.onchange=()=>fn(+el.value);root.append(el);
 }
 if(m===0||m===3){
  select('目标函数',names,s.f,i=>{s.f=i;s.alpha=[.13,.001,.002,.01][i];restart();controls()});
  if(!m)range('学习率','alpha',.0001,[.65,.005,.01,.08][s.f],.0001,()=>{if(s.done)restart()});
  else range('惯性权重','w',0,1.2,.01);
  const eq=document.createElement('small');eq.textContent='f(x,y) = '+equations[s.f];eq.style.flexBasis='100%';root.append(eq);
 }
 if(m===1){
  const check=document.createElement('label');
  check.innerHTML='<input type="checkbox"> 显示残差平方示意';
  check.onchange=e=>{s.squares=e.target.checked;draw()};
  root.append(check);
 }
 if(m===2){
  range('聚类数 K','k',2,Math.min(6,s.points.length),1,()=>restart());
  const reseed=document.createElement('button');
  reseed.textContent='重选中心';reseed.onclick=()=>restart();root.append(reseed);
 }
 if(m===4)for(const key of ['start','end']){
  const label=key==='start'?'起点':'终点';
  select(label,s.points.map((_,i)=>label+' '+letter(i)),s[key],i=>{s[key]=i;restart()});
 }
 if(m===5){range('每批投点','batch',10,500,10);range('总采样','limit',100,50000,100,()=>restart())}
 $('#upload').hidden=![1,2].includes(m);
 for(const id of ['run','step'])$('#'+id).hidden=m===1;
}
function local(e){
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return [p.x,p.y];
}
function nearest(points,p){
 let index=-1,best=16;points.forEach((q,i)=>{const d=dist(map(q),p);if(d<best){index=i;best=d}});return index;
}
function surfacePoint(e){
 const el=document.elementFromPoint(e.clientX,e.clientY);
 if(el?.dataset.x===undefined)return null;
 const h=s.bound/30;return [+el.dataset.x+h,+el.dataset.y+h];
}
svg.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 const p=local(e);
 if(p[0]<0||p[0]>640)return;
 drag={p,turn,tilt,seed:surfacePoint(e),index:-1};
 if(m===1||m===2||m===4){
  stop();drag.index=nearest(m===2?s.centers:s.points,p);draw();
 }
 svg.setPointerCapture(e.pointerId);
};
svg.onpointermove=e=>{
 if(!e.isPrimary)return;
 const p=local(e),probe=$('#probe');
 if(drag&&dist(p,drag.p)>3)drag.moved=true;
 if(drag?.moved){
  if(m===0||m===3){turn=drag.turn+(p[0]-drag.p[0])*.009;tilt=clamp(drag.tilt+(p[1]-drag.p[1])*.006,.12,1.45);draw()}
  if(drag.index>=0){
   (m===2?s.centers:s.points)[drag.index]=unmap(p);
   if(m===4)restart();else{s.done=false;s.n=0;draw()}
  }
 }
 let xy;
 if(p[0]<0||p[0]>640){probe.hidden=true;return}
 if(m===0||m===3)xy=drag?.moved?null:surfacePoint(e);
 else if(m===5)xy=p[0]>340||p[0]<52?null:[(p[0]-196)/144,(169-p[1])/144];
 else xy=unmap(p);
 probe.hidden=!xy;
 if(xy){
  probe.textContent=xy.map(v=>v.toFixed(2)).join(', ')+(m===0||m===3?' · f≈'+fmt(fun(xy)):'');
  probe.style.left=clamp(e.clientX-svg.getBoundingClientRect().left+10,0,svg.clientWidth-probe.offsetWidth)+'px';
  probe.style.top=Math.max(0,e.clientY-svg.getBoundingClientRect().top-32)+'px';
 }
};
svg.onpointerup=e=>{
 if(!drag||!e.isPrimary)return;
 const d=drag;drag=null;
 if(d.moved)return;
 if((m===0||m===3)&&d.seed)restart(d.seed);
 if((m===1||m===2)&&d.index<0&&s.points.length<500){s.points.push(unmap(d.p));s.n=0;s.done=false;if(m===2&&s.points.length<=6)controls();draw()}
 if(m===4&&d.index>=0){s[s.next]=d.index;s.next=s.next==='start'?'end':'start';restart();controls()}
 if(m===5&&!s.done&&d.p[0]>=52&&d.p[0]<=340&&d.p[1]>=25&&d.p[1]<=313)step();
};
svg.onpointercancel=()=>{drag=null};
svg.onpointerleave=()=>$('#probe').hidden=true;
svg.addEventListener('wheel',e=>{
 if((m!==0&&m!==3)||e.ctrlKey)return;
 const next=clamp(zoom-e.deltaY*.0008,.55,1.65);
 if(next!==zoom){e.preventDefault();zoom=next;draw()}
},{passive:false});
$('#upload').onclick=()=>$('#csv').click();
$('#csv').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';
 const original=s;
 try{
  if(file.size>100000)throw Error();
  const rows=(await file.text()).trim().split(/\r?\n/).map(l=>l.split(',').map(v=>v.trim()));
  if(original!==s)return;
  if(rows[0].join(',').toLowerCase()==='x,y')rows.shift();
  if(rows.length<2||rows.length>500||rows.some(r=>r.length!==2||r.some(v=>!v||!Number.isFinite(+v)||Math.abs(+v)>1e9)))throw Error();
  s.points=rows.map(r=>r.map(Number));s.k=Math.min(s.k,s.points.length);bounds();restart();controls();
 }catch{$('#state').textContent='需要 2–500 行两列数字，可带 x,y 表头，绝对值不超过 10⁹。'}
};
function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function exportChart(png){
 const clone=svg.cloneNode(true);
 clone.setAttribute('width',1280);clone.setAttribute('height',676);
 const blob=new Blob([new XMLSerializer().serializeToString(clone)],{type:'image/svg+xml;charset=utf-8'});
 const name=models[m][0];if(!png)return download(blob,name+'.svg');
 const img=new Image();img.onload=()=>{
  const c=document.createElement('canvas');c.width=1280;c.height=676;
  c.getContext('2d').drawImage(img,0,0);URL.revokeObjectURL(img.src);c.toBlob(b=>download(b,name+'.png'));
 };img.src=URL.createObjectURL(blob);
}
$('#svg').onclick=()=>exportChart(false);$('#png').onclick=()=>exportChart(true);
$('#run').onclick=play;$('#step').onclick=()=>{stop();step()};$('#reset').onclick=setup;
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();draw()}});
window.addEventListener('themechange',()=>{if(s)draw()});
function showTab(i){
 tab=i;
 document.querySelectorAll('#tabs button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 $('#source').hidden=!i;$('#theory').hidden=!!i;
 if(i)$('code').textContent=examples[m][i-1];
 $('#copy').textContent='复制代码';
}
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('code').textContent);$('#copy').textContent='已复制'}
 catch{const r=document.createRange();r.selectNodeContents($('code'));getSelection().removeAllRanges();getSelection().addRange(r);$('#copy').textContent='已选中，请复制'}
};
$('#download').onclick=()=>download(new Blob([$('code').textContent],{type:'text/plain'}),models[m][0]+'_demo.'+(tab===1?'py':'m'));
document.querySelectorAll('#tabs button').forEach((b,i)=>b.onclick=()=>showTab(i));
function choose(){
 drag=null;
 m=Math.max(0,models.findIndex(row=>row[0]===location.hash.slice(1)));
 const [id,title,icon,cat,intro,formula,keys,use,tip]=models[m];
 $('#modelTitle').textContent=title;svg.setAttribute('aria-label',title+'交互图');
 $('#category').textContent='0'+(m+1)+'  /  '+cat;
 $('#tip').textContent=tip;$('#explainLab').textContent=intro;$('#use').textContent=use;
 $('#keys').innerHTML=keys.split('|').map(v=>'<span title="'+v+'">'+v+'</span>').join('');
 if(window.katex)katex.render(formula,$('#math'),{throwOnError:false});else $('#math').textContent=formula;
 document.querySelectorAll('#catalog button').forEach((b,i)=>b.setAttribute('aria-pressed',i===m));
 $('#probe').hidden=true;showTab(0);setup();
}
models.forEach(([id,title,icon],i)=>{
 const b=document.createElement('button');b.innerHTML='<i>'+icon+'</i>'+title+'<span>0'+(i+1)+'</span>';
 b.onclick=()=>{location.hash=id};$('#catalog').append(b)
});
window.addEventListener('hashchange',choose);choose();
})();
