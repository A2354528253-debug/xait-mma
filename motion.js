(() => {
  const canvas = document.querySelector('.motion-field');
  if (!canvas) return;
  const context = canvas.getContext('2d', { alpha: true });
  const motionToggle = document.querySelector('.motion-toggle');
  let motionEnabled = localStorage.getItem('site-motion') !== 'off';
  function updateMotionToggle() {
    if (!motionToggle) return;
    motionToggle.setAttribute('aria-pressed', String(motionEnabled));
    motionToggle.setAttribute('aria-label', motionEnabled ? '关闭背景动效' : '开启背景动效');
    motionToggle.querySelector('.motion-toggle-state').textContent = motionEnabled ? 'ON' : 'OFF';
  }
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!context) return;
  const waves = [];
  const focus = { x: 0, y: 0, tx: 0, ty: 0, power: 0, target: 0 };
  let width, height, step, frame = 0, last = 0;
  const enabled = () => motionEnabled && !reducedMotion.matches && !document.hidden;

  function schedule() {
    if (!frame && enabled()) frame = requestAnimationFrame(render);
  }

  function render(now) {
    frame = 0;
    const dt = last ? Math.min(64, now - last) : 16;
    last = now;
    const ease = 1 - Math.exp(-dt / 68);
    focus.x += (focus.tx - focus.x) * ease;
    focus.y += (focus.ty - focus.y) * ease;
    focus.power += (focus.target - focus.power) * ease;
    if (Math.abs(focus.target - focus.power) < .003) focus.power = focus.target;

    while (waves.length && now - waves[0].start >= 900) waves.shift();
    for (const wave of waves) {
      const progress = Math.max(0, now - wave.start) / 900;
      wave.radius = progress * Math.min(365, width * .72);
      wave.strength = (1 - progress) ** 1.35;
    }
    draw();
    if (waves.length || focus.power !== focus.target ||
        (focus.target && Math.hypot(focus.tx - focus.x, focus.ty - focus.y) > .3)) {
      schedule();
    } else last = 0;
  }

  function draw() {
    const dark = document.documentElement.dataset.theme === 'dark';
    context.clearRect(0, 0, width, height);
    const shift = enabled() ? (window.scrollY * .16) % (step * 5) : 0;
    const minor = new Path2D();
    const major = new Path2D();
    const previous = [];
    // Sample each edge at half-grid intervals. Both axes share the same displaced nodes.
    const half = step / 2;
    for (let row = -2; row * half - shift <= height + step; row++) {
      const y = row * half - shift;
      let leftX, leftY;
      for (let col = -2; col * half <= width + step; col++) {
        const x = col * half;
        let px = x, py = y, glow = 0;
        if (focus.power) {
          const dx = x - focus.x, dy = y - focus.y;
          const weight = Math.max(0, 1 - (dx * dx + dy * dy) / (width < 600 ? 19600 : 62500));
          glow = weight * weight * focus.power;
          px += dx * glow * .54;
          py += dy * glow * .54;
        }
        for (const wave of waves) {
          const dx = x - wave.x, dy = y - wave.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const phase = (dist - wave.radius) / 58;
          if (Math.abs(phase) >= 1) continue;
          const pulse = (1 - phase * phase) ** 2 * wave.strength;
          const scale = 10 * pulse / Math.max(24, dist);
          px += dx * scale;
          py += dy * scale;
          glow = Math.max(glow, pulse);
        }
        if (row % 2 === 0 && col > -2) {
          const line = row % 10 === 0 ? major : minor;
          line.moveTo(leftX, leftY);
          line.lineTo(px, py);
        }
        if (col % 2 === 0) {
          const index = col + 2;
          if (row > -2) {
            const line = col % 10 === 0 ? major : minor;
            line.moveTo(previous[index], previous[index + 1]);
            line.lineTo(px, py);
          }
          previous[index] = px;
          previous[index + 1] = py;
          if (row % 2 === 0 && glow > .025) {
            context.globalAlpha = glow;
            context.fillStyle = col % 10 && row % 10 ? (dark ? '#88c8ee' : '#40696c') : (dark ? '#ffb36d' : '#b65e36');
            context.beginPath();
            context.arc(px, py, 1.4 + glow * 1.7, 0, Math.PI * 2);
            context.fill();
            context.globalAlpha = 1;
          }
        }
        leftX = px;
        leftY = py;
      }
    }
    context.strokeStyle = dark ? 'rgba(160,204,248,.13)' : 'rgba(62,88,86,.11)';
    context.stroke(minor);
    context.strokeStyle = dark ? 'rgba(160,204,248,.22)' : 'rgba(62,88,86,.19)';
    context.stroke(major);
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = last = focus.target = focus.power = waves.length = 0;
    draw();
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    step = width < 600 ? 32 : 40;
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4000000 / (width * height)));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    reset();
  }

  function release() {
    focus.target = 0;
    schedule();
  }
  const passive = { passive: true };
  window.addEventListener('pointerdown', event => {
    if (!enabled() || event.button !== 0) return;
    if (event.isPrimary) {
      focus.x = focus.tx = event.clientX;
      focus.y = focus.ty = event.clientY;
      focus.target = 1;
    }
    if (waves.length >= 4) waves.shift();
    waves.push({ x: event.clientX, y: event.clientY, start: performance.now() });
    schedule();
  }, passive);
  window.addEventListener('pointermove', event => {
    if (!enabled() || !event.isPrimary) return;
    focus.tx = event.clientX;
    focus.ty = event.clientY;
    if (!focus.power) {
      focus.x = focus.tx;
      focus.y = focus.ty;
    }
    focus.target = 1;
    schedule();
  }, passive);
  window.addEventListener('pointerout', event => {
    if (!event.relatedTarget) release();
  }, passive);
  window.addEventListener('pointerup', event => {
    if (event.pointerType !== 'mouse') release();
  }, passive);
  window.addEventListener('pointercancel', release, passive);
  window.addEventListener('blur', release);
  window.addEventListener('scroll', schedule, passive);
  window.addEventListener('resize', resize);
  window.addEventListener('themechange', reset);
  document.addEventListener('visibilitychange', reset);
  reducedMotion.addEventListener('change', reset);
  motionToggle?.addEventListener('click', () => {
    motionEnabled = !motionEnabled;
    localStorage.setItem('site-motion', motionEnabled ? 'on' : 'off');
    updateMotionToggle();
    reset();
  });
  updateMotionToggle();
  resize();
})();
