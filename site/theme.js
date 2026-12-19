(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const meta = document.querySelector('meta[name=theme-color]');
  let choice, timer;
  try {
    choice = localStorage.getItem('hayasa-theme');
  } catch {}
  const isDark = () => choice ? choice === 'dark' : system.matches;
  function apply(dark) {
    root.classList.toggle('dark', dark);
    const button = document.querySelector('[data-theme]');
    if (button) {
      button.title = 'Switch to ' + (dark ? 'light' : 'dark') + ' theme';
      button.setAttribute('aria-label', button.title);
    }
    meta.content = dark ? '#1e1f1e' : '#faf9f6';
  }
  // Set the initial scheme before CSS loads. Only animate later changes.
  apply(isDark());
  function update() {
    const dark = isDark();
    const change = () => {
      apply(dark);
      const pending = [];
      window.dispatchEvent(new CustomEvent('hayasa-theme', { detail: pending }));
      // Give warm workers a frame to recolor the code. Never block on a download.
      if (pending.length) return Promise.race([
        Promise.all(pending), new Promise(resolve => setTimeout(resolve, 90)),
      ]);
    };
    if (reduce.matches || document.hidden) return change();
    if (document.startViewTransition) return document.startViewTransition(change);
    root.classList.add('changing-theme');
    change();
    clearTimeout(timer);
    timer = setTimeout(() => root.classList.remove('changing-theme'), 380);
  }
  system.onchange = () => { if (!choice) update(); };
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('[data-theme]');
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="moon" d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g></svg>';
    apply(isDark());
    button.onclick = () => {
      choice = isDark() ? 'light' : 'dark';
      try {
        localStorage.setItem('hayasa-theme', choice);
      } catch {}
      update();
    };
  });
})();
