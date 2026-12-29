(() => {
  const system = matchMedia('(prefers-color-scheme: dark)');
  let mode = 'auto';
  try { mode = localStorage.getItem('appearance') || mode; } catch {}
  function apply() {
    const dark = mode === 'dark' || (mode === 'auto' && system.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content = dark ? '#111c29' : '#f5f5f7';
    window.dispatchEvent(new Event('themechange'));
  }
  apply();
  system.addEventListener('change', apply);
  document.addEventListener('DOMContentLoaded', () => {
    const picker = document.querySelector('.appearance');
    picker.value = mode;
    picker.onchange = () => {
      mode = picker.value;
      try { localStorage.setItem('appearance', mode); } catch {}
      apply();
    };
    const menu = document.querySelector('.mobile-menu');
    document.addEventListener('click', e => {
      if (!menu.contains(e.target) || e.target.closest('a')) menu.open = false;
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
  });
})();