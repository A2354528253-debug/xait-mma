// Add one entry per interactive resource. The viewer supplies controls and drawing helpers.
// draw uses a 600 by 276 logical canvas. Return a short live readout.
window.libraryModels = [
  {
    tab:'线性拟合', type:'模型', title:'直线拟合与残差',
    body:'改变斜率，比较散点到直线的竖直距离。残差平方和越小，拟合越好。',
    formula:'ŷ = kx + 1， SSE = Σ (yᵢ − ŷᵢ)²',
    parameter:'斜率 k', min:0, max:1.5, step:0.01, value:0.72,
    draw({k, cursor, line, dot, label, ink, gold}) {
      const points=[[.4,1.1],[1,2.1],[1.4,1.65],[2,2.9],[2.7,3.3],[3.1,3],[3.8,4.4],[4.3,4.1],[4.8,5.15]];
      const xy=(x,y)=>[38+x*105,247-y*26];
      for(let j=0;j<=8;j++)line([xy(0,j),xy(5,j)],ink,1,j?.12:.55);
      line([xy(0,0),xy(0,8.8)],ink,1,.55);
      let error=0;
      for(const [x,y] of points){
        const estimate=k*x+1;
        error+=(y-estimate)**2;
        line([xy(x,y),xy(x,estimate)],gold,1.8,.7);
        dot(xy(x,y),gold,5);
      }
      line([xy(0,1),xy(5,5*k+1)],ink,3);
      if(cursor){
        const x=Math.max(0,Math.min(5,(cursor.x-38)/105));
        const y=k*x+1,p=xy(x,y);
        dot(p,ink,5);label('('+x.toFixed(2)+', '+y.toFixed(2)+')',...p);
      }
      return 'k='+k.toFixed(2)+'  SSE='+error.toFixed(2);
    }
  }
];