export function setupSnippets() {
  const commands = { npm: 'npm install', pnpm: 'pnpm add', yarn: 'yarn add', bun: 'bun add' };
  let manager = 'npm';
  try {
    const saved = localStorage.getItem('hayasa-manager');
    if (Object.hasOwn(commands, saved)) manager = saved;
  } catch {}
  for (const pre of document.querySelectorAll(
    '.manual pre, .guide pre:not(.chat pre), .manual blockquote',
  )) {
    const wrap = document.createElement('div');
    wrap.className = 'snippet';
    pre.before(wrap);
    const toolbar = document.createElement('div');
    wrap.append(toolbar, pre);
    if (pre.textContent.trim() === 'npm install @warenek/hayasa') {
      const select = document.createElement('select');
      select.dataset.manager = '';
      select.setAttribute('aria-label', 'Package manager');
      for (const name of Object.keys(commands)) select.add(new Option(name, name));
      toolbar.append(select);
      pre.querySelector('code').className = 'command';
    }
    const button = document.createElement('button');
    const label =
      pre.matches('blockquote') || pre.closest('[aria-labelledby=agents-title]')
        ? 'Copy prompt'
        : pre.closest('.code-example')
          ? 'Copy integration code'
          : 'Copy';
    toolbar.append(button);
    button.textContent = label;
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent.trimEnd());
        button.textContent = 'Copied';
      } catch {
        getSelection().selectAllChildren(pre);
        button.textContent = 'Select and copy';
      }
      setTimeout(() => (button.textContent = label), 1600);
    };
  }
  function sync() {
    const text = commands[manager] + ' @warenek/hayasa';
    for (const select of document.querySelectorAll('[data-manager]')) select.value = manager;
    for (const code of document.querySelectorAll('.install code, .command')) code.textContent = text;
    document.querySelector('.install')?.setAttribute('aria-label', 'Copy ' + text);
  }
  for (const el of document.querySelectorAll('[data-manager]')) {
    el.onchange = () => {
      manager = el.value;
      try {
        localStorage.setItem('hayasa-manager', manager);
      } catch {}
      sync();
    };
  }
  sync();
}
