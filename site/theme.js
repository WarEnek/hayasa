(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  let choice;
  try {
    choice = localStorage.getItem('hayasa-theme');
  } catch {}
  function apply() {
    const dark = choice ? choice === 'dark' : system.matches;
    root.classList.toggle('dark', dark);
    const button = document.querySelector('[data-theme]');
    if (button) {
      button.textContent = dark ? '☀' : '☾';
      button.title = 'Switch to ' + (dark ? 'light' : 'dark') + ' theme';
      button.setAttribute('aria-label', button.title);
    }
    document.querySelector('meta[name=theme-color]').content = dark ? '#101322' : '#f1f4ff';
  }
  apply();
  const update = () => {
    apply();
    window.dispatchEvent(new Event('hayasa-theme'));
  };
  system.onchange = update;
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    document.querySelector('[data-theme]').onclick = () => {
      choice = root.classList.contains('dark') ? 'light' : 'dark';
      try {
        localStorage.setItem('hayasa-theme', choice);
      } catch {}
      update();
    };
  });
})();
