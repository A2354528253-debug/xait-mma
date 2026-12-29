(() => {
  const releaseBase = 'https://github.com/A2354528253-debug/xait-mma/releases/download';
  // 每个比赛、每个资料分类：年份 -> 压缩包地址
  const files = {
    ncmc: {
      problems: Object.fromEntries([2020, 2021, 2022, 2023, 2024, 2025].map(year => [year, `${releaseBase}/cumcm-problems/CUMCM${year}.zip`])),
      papers: Object.fromEntries([2020, 2021, 2022, 2023, 2024].map(year => [year, `${releaseBase}/cumcm-problems/${year}.zip`]))
    },
    mathcup: {
      problems: Object.fromEntries([2023, 2024, 2026].map(year => [year, `${releaseBase}/华数杯真题与优秀论文/HSB${year}.zip`])),
      papers: Object.fromEntries([2020, 2021, 2022, 2023].map(year => [year, `${releaseBase}/华数杯真题与优秀论文/HSB${year}papers.zip`]))
    }
  };

  const form = document.querySelector('.filters');
  const { query, competition, year, kind } = form.elements;
  const list = document.querySelector('.archive-list');
  const tools = document.querySelector('.resource-tools');
  const heading = document.querySelector('.archive-heading');
  const results = document.querySelector('.matches');
  const records = [...tools.querySelectorAll('article')].map((card, i) => ({
    title: card.querySelector('h2').textContent,
    words: card.textContent, link: card.querySelector('a'), kind: i ? 'software' : 'template'
  }));
  for (const group of list.children) {
    const id = group.dataset.competition;
    const name = group.querySelector('.archive-name').textContent;
    const alias = group.querySelector('small').textContent + (id === 'ncmc' ? ' 国赛 高教社杯' : '');
    competition.add(new Option(name, id));
    for (const [type, years] of Object.entries(files[id] || {})) {
      for (const [date, href] of Object.entries(years)) {
        const title = name + ' · ' + date + ' 年' + (type === 'papers' ? '优秀论文' : '历年真题');
        const link = document.createElement('a');
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = '下载 ZIP ↓';
        records.push({ title, words: title + ' ' + alias, link, kind: type, date, id });
      }
    }
  }
  records.sort((a,b) => Number(b.date || 0) - Number(a.date || 0));
  for (const date of new Set(records.map(r => r.date).filter(Boolean))) year.add(new Option(date, date));

  function filter() {
    const tokens = query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const active = !!(tokens.length || competition.value || year.value || kind.value);
    for (const block of [tools, heading, list]) block.hidden = active;
    const matches = records.filter(r =>
      (!competition.value || r.id === competition.value) &&
      (!year.value || r.date === year.value) && (!kind.value || r.kind === kind.value) &&
      tokens.every(t => r.words.toLowerCase().includes(t)));
    form.querySelector('output').value = matches.length ? '共 ' + matches.length + ' 项资料' : '没有匹配的资料，请调整筛选条件';
    results.replaceChildren();
    if (!active) return;
    for (const record of matches) {
      const row = document.createElement('div');
      const link = record.link.cloneNode(true);
      link.setAttribute('aria-label', link.textContent + ' ' + record.title);
      row.append(record.title, link);
      results.append(row);
    }
  }
  // Restore links from the exercise and keep filtered results bookmarkable.
  const params = new URLSearchParams(location.search);
  const controls = [query, competition, year, kind];
  for (const control of controls) {
    const value = params.get(control.name);
    if (value && (!control.options || [...control.options].some(o => o.value === value))) {
      control.value = value;
    }
  }
  function syncFilters() {
    filter();
    if (!/^https?:$/.test(location.protocol)) return;
    const url = new URL(location.href);
    for (const control of controls) {
      if (control.value) url.searchParams.set(control.name, control.value);
      else url.searchParams.delete(control.name);
    }
    url.hash = 'filters';
    history.replaceState(history.state, '', url);
  }
  form.oninput = syncFilters;
  form.onsubmit = e => e.preventDefault();
  form.onreset = () => setTimeout(syncFilters, 0);
  window.addEventListener('pageshow', filter);
  filter();

  function yearCards(competition, kind) {
    const label = kind === 'problems' ? '真题' : '优秀论文';
    const type = kind === 'problems' ? '题目' : '论文';
    const entries = Object.entries(files[competition]?.[kind] ?? {}).sort((a, b) => Number(b[0]) - Number(a[0]));
    if (!entries.length) {
      return `<article class="year-card"><div class="resource-type">——<br><span>${type}</span></div><div class="resource-detail"><p class="eyebrow">${label}</p><h3>资料整理中</h3><p>资料尚未上传，后续将按年份补充</p></div><span class="pending">待上传</span></article>`;
    }
    return entries.map(([year, href]) => `<article class="year-card"><div class="resource-type">${year}<br><span>${type}</span></div><div class="resource-detail"><p class="eyebrow">${label} / ${year}</p><h3>${year} 年${label}</h3><p>公开资料，可直接下载</p></div><a class="download-button" href="${href}" target="_blank" rel="noopener">下载 ${year} 年资料 <b>↓</b></a></article>`).join('');
  }

  document.querySelectorAll('.archive-toggle').forEach(button => {
    button.addEventListener('click', () => {
      const group = button.closest('.archive-group');
      const content = group.querySelector('.archive-content');
      const open = group.classList.toggle('open');
      button.setAttribute('aria-expanded', String(open));
      content.setAttribute('aria-hidden', String(!open));
      content.toggleAttribute('inert', !open);
      content.querySelectorAll('.sub-content').forEach(panel => panel.toggleAttribute('inert', !open || !panel.closest('.sub-group').classList.contains('open')));
    });
  });

  document.querySelectorAll('.sub-toggle').forEach(button => {
    button.addEventListener('click', () => {
      const group = button.closest('.sub-group');
      const parent = group.closest('.archive-group');
      const content = group.querySelector('.sub-content');
      if (!content.dataset.loaded) {
        content.innerHTML = yearCards(parent.dataset.competition, group.dataset.kind);
        content.dataset.loaded = 'true';
      }
      const open = group.classList.toggle('open');
      button.setAttribute('aria-expanded', String(open));
      content.setAttribute('aria-hidden', String(!open));
      content.toggleAttribute('inert', !open);
    });
  });
})();
