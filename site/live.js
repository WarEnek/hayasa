import { integration, paint } from './integration.js';

export function liveExample(language) {
  const [source, , js] = document.querySelectorAll('.manual pre code');
  const snippet = source.closest('.snippet');
  const bar = snippet.firstElementChild;
  const edit = document.createElement('button');
  edit.textContent = 'Edit example';
  const input = document.createElement('textarea');
  input.className = 'live-input';
  input.setAttribute('aria-label', 'Edit ' + language + ' code');
  input.maxLength = 16000;
  input.value = source.textContent.trimEnd();
  input.spellcheck = false;
  input.hidden = true;
  bar.prepend(edit);
  bar.after(input);
  edit.onclick = () => {
    input.hidden = !input.hidden;
    edit.textContent = input.hidden ? 'Edit example' : 'Done';
    if (!input.hidden) input.focus();
  };
  let worker,
    timeout,
    debounce,
    seq = 0;
  function terminate() {
    worker?.terminate();
    worker = null;
    clearTimeout(timeout);
  }
  input.oninput = () => {
    const content = input.value;
    source.textContent = content;
    js.textContent = integration(language, content, 'dark') + '\nconsole.log(html)';
    for (const link of document.querySelectorAll('article a[href^="/#lang="]')) {
      const params = new URLSearchParams(link.hash.slice(1));
      params.set('code', content);
      link.setAttribute('href', '/#' + params.toString());
    }
    clearTimeout(debounce);
    seq++;
    debounce = setTimeout(() => {
      worker ??= new Worker('/worker.js?v=' + __HAYASA_VERSION__, { type: 'module' });
      worker.onmessage = ({ data }) => {
        if (data.seq !== seq) return;
        clearTimeout(timeout);
        paint(source, data.html, content);
        paint(js, data.integration, js.textContent);
      };
      worker.onerror = terminate;
      worker.postMessage({
        seq,
        content,
        language,
        theme: 'dark',
        full: true,
        integration: js.textContent,
      });
      clearTimeout(timeout);
      timeout = setTimeout(terminate, 4000);
    }, 140);
  };
}
