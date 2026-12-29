(() => {
  const sections = document.querySelectorAll('.section, .practice-section, .join-section, .template-feature, .archive-group');
  if (!('IntersectionObserver' in window)) return;
  sections.forEach(section => section.classList.add('reveal'));
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  sections.forEach(section => observer.observe(section));
})();

// One cell represents one mu in the introductory exercise.
(() => {
  const slider = document.querySelector('#acres');
  if (!slider) return;
  const fields = document.querySelector('.fields');
  const cells = Array.from({length:10}, () => fields.appendChild(document.createElement('i')));
  function update() {
    const a = slider.valueAsNumber;
    const b = 10 - a;
    const extra = Math.max(0, a - 6);
    const income = 300 * Math.min(6, a) - 100 * extra + 200 * b;
    cells.forEach((cell, i) => {
      cell.className = i >= a ? 'crop-b' : i >= 6 ? 'excess' : 'crop-a';
    });
    document.querySelector('#crop-a').textContent = '甲 ' + a + ' 亩';
    document.querySelector('#crop-b').textContent = '乙 ' + b + ' 亩';
    slider.setAttribute('aria-valuetext', '甲 ' + a + ' 亩，乙 ' + b + ' 亩');
    document.querySelector('#profit').value = income.toLocaleString('zh-CN') + ' 元';
    document.querySelector('#explain').textContent = extra
      ? '斜纹标出超出需求的 ' + extra + ' 亩甲，合计亏损 ' + extra * 100 + ' 元。'
      : a === 6 ? '甲的产量刚好满足市场需求。' : '市场还能消化 ' + (6 - a) + ' 亩甲的产量。';
  }
  slider.oninput = update;
  document.querySelector('#optimum').onclick = () => {
    slider.value = 6;
    update();
    slider.focus();
  };
  window.addEventListener('pageshow', update);
  update();
})();
