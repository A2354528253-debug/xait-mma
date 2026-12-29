(() => {
  const graph = document.querySelector('.graph-paper');
  const svg = graph.querySelector('svg');
  const slider = graph.querySelector('input');
  const model = graph.querySelector('select');
  const curve = svg.querySelector('.curve');
  const samples = svg.querySelector('.samples');
  const output = graph.querySelector('output');
  const noise = [-12, 20, -18, 14, 7, -15, 21, -8, -12, 18, -9, 13, -15, 7, 16];
  const marker=document.createElementNS(svg.namespaceURI,'g');
  marker.innerHTML='<circle r="9" fill="var(--orange)"/><text font-size="28" fill="var(--navy)" stroke="var(--paper-bright)" stroke-width="6" paint-order="stroke"></text>';
  svg.append(marker);
  function inspect(e) {
    const local=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const px=Math.max(60,Math.min(660,local.x)), x=(px-360)/78;
    const k=slider.valueAsNumber;
    const y=model.value==='sin'?Math.sin(k*x):Math.exp(-k*x*x);
    marker.setAttribute('transform','translate('+px+' '+(280-y*(model.value==='sin'?139:196))+')');
    marker.lastChild.setAttribute('x',px>420?-225:12);
    marker.lastChild.setAttribute('y',-15);
    marker.lastChild.textContent='('+x.toFixed(2)+', '+y.toFixed(2)+')';
    marker.style.display='';
  }
  svg.onpointerleave=svg.onpointercancel=()=>marker.style.display='none';
  function draw() {
    marker.style.display='none';
    const k = Number(slider.value);
    const sine = model.value === 'sin';
    const formula = sine ? 'y = sin(' + k.toFixed(2) + 'x)' : 'y = exp(−' + k.toFixed(2) + 'x²)';
    output.value = formula;
    svg.setAttribute('aria-label', formula + '，散点为模拟观测值');
    const y = px => {
      const x = (px - 360) / 78;
      return 280 - (sine ? 139 * Math.sin(k * x) : 196 * Math.exp(-k * x * x));
    };
    let path = 'M60 ' + y(60);
    for (let px = 62; px <= 660; px += 2) path += 'L' + px + ' ' + y(px).toFixed(2);
    curve.setAttribute('d', path);
    [...samples.children].forEach((point, i) =>
      point.setAttribute('cy', y(80 + i * 40) + noise[i]));
  }
  noise.forEach((_, i) => {
    const point = document.createElementNS(svg.namespaceURI, 'circle');
    point.setAttribute('cx', 80 + i * 40);
    point.setAttribute('r', 5);
    samples.append(point);
  });
  model.onchange = slider.oninput = draw;
  // Horizontal gestures adjust k. Vertical gestures stay with native scrolling.
  function adjust(e) {
    const box = svg.getBoundingClientRect();
    slider.value = .5 + 1.5 * (e.clientX - box.left) / box.width;
    draw();
  }
  svg.onpointerdown = e => {
    if (e.button !== 0 || !e.isPrimary) return;
    svg.setPointerCapture(e.pointerId);
    adjust(e);
    inspect(e);
  };
  svg.onpointermove = e => {
    if (e.isPrimary && svg.hasPointerCapture(e.pointerId)) adjust(e);
    inspect(e);
  };
  draw();
})();