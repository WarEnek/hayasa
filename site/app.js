import { examples } from './examples.js';
import { setupSnippets } from './common.js';
import { integration, paint } from './integration.js';
import { compare, release } from './peer.js';
const languages = __PICKER__.map(([id, name, aliases, shiki]) => ({ id, name, aliases, shiki }));

const $ = (selector) => document.querySelector(selector);
const editor = $('textarea');
const surface = $('.editor');
const preview = $('#preview');
const lines = $('#lines');
const demo = $('.demo');
const choose = $('.choose');
const dialog = $('dialog');
const search = $('#picker input');
const list = $('#list');
const stream = $('#stream');
const tabs = [...document.querySelectorAll('.tab')];
const strips = [...document.querySelectorAll('.strips i')];
const reduceMotion = matchMedia('(prefers-reduced-motion:reduce)');
const mobile = matchMedia('(max-width:680px)');
const drafts = new Map();
let samples,
  selection = 0;
let mode = 'preview';
const result = $('#result');
const theme = () => (document.documentElement.classList.contains('dark') ? 'dark' : 'light');
setupSnippets();
let current = 'typescript';
let seq = 0;
let recoloring;
let timer, worker, playing, notification, tickTimer;
let lineCount = lines.textContent.split('\n').length;
let queued = false;
let busy = false;

function animate(node, frames) {
  if (reduceMotion.matches) return;
  node.animate(frames, { duration: 170, easing: 'ease-out' });
}

function resetStrips() {
  for (const strip of strips) strip.style.removeProperty('scale');
}
reduceMotion.onchange = resetStrips;

function updateTabs() {
  const pinned = tabs.some((tab) => tab.dataset.id === current);
  for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.id === current));
  $('.choose span').textContent =
    pinned && !mobile.matches ? 'More' : languages.find((item) => item.id === current).name;
  choose.setAttribute('aria-label', $('.choose span').textContent + ' · Choose a language');
  choose.setAttribute('aria-pressed', String(!pinned || mobile.matches));
}
async function selectLanguage(id, reset = false, code) {
  stop();
  const ticket = ++selection;
  if (!reset && id === current && code == null) return;
  if (code == null && !Object.hasOwn(examples, id) && !samples) {
    $('#hint').textContent = 'Loading example…';
    try {
      samples = await (await fetch('/samples.json')).json();
    } catch {
      if (selection === ticket) $('#hint').textContent = 'Example unavailable. Try again.';
      return;
    }
  }
  if (ticket !== selection) return;
  if (reset) drafts.delete(id);
  if (code != null) drafts.set(id, code);
  current = id;
  const compareButton = $('button[data-mode="compare"]');
  const language = languages.find(item => item.id === id);
  compareButton.disabled = !language.shiki;
  compareButton.title = compareButton.disabled ? 'Shiki has no grammar for this language' : 'Compare with Shiki';
  editor.value = drafts.get(id) ?? examples[id] ?? samples[id];
  editor.placeholder = 'Paste ' + language.name + ' code here';
  editor.setSelectionRange(0, 0);
  editor.scrollTop = editor.scrollLeft = 0;
  if (compareButton.disabled && mode === 'compare') setMode('preview');
  updateTabs();
  animate(surface, [
    { opacity: 0.65, transform: 'translateY(3px)' },
    { opacity: 1, transform: 'none' },
  ]);
  render();
}
function sync() {
  preview.scrollTop = lines.scrollTop = editor.scrollTop;
  preview.scrollLeft = editor.scrollLeft;
}
function fallback() {
  clearTimeout(timer);
  worker?.terminate();
  worker = undefined;
  queued = busy = false;
  preview.textContent = editor.value;
  result.textContent = 'Output unavailable. Edit the code to retry.';
  $('#time').textContent = '';
  $('#hint').textContent = 'Plain text · Edit to retry';
  sync();
}
function receive({ data }) {
  busy = false;
  clearTimeout(timer);
  if (queued) return send();
  if (data.seq !== seq) return;
  // Only attach the renderer's escaped, text-preserving markup.
  const template = document.createElement('template');
  template.innerHTML = data.html;
  if (
    template.content.textContent !== editor.value ||
    template.content.querySelector(':not(pre,code,span)')
  )
    return fallback();
  preview.replaceChildren(template.content);
  if (data.integration) {
    const code = $('.code-example code');
    paint(code, data.integration, code.textContent);
  }
  if (surface.hidden)
    result.textContent = mode === 'html' ? data.html : JSON.stringify(data.rows, null, 2);
  $('[data-copy=code]').disabled = false;
  if (data.seq !== recoloring) {
    $('#time').textContent = data.ms < 0.01 ? '< 0.01 ms' : data.ms.toFixed(2) + ' ms';
  }
  sync();
}
function prepareWorker() {
  if (!worker) {
    try {
      worker = new Worker('./worker.js?v=' + __HAYASA_VERSION__, { type: 'module' });
    } catch {
      return;
    }
    worker.onmessage = receive;
    worker.onerror = fallback;
    worker.onmessageerror = fallback;
  }
  return worker;
}
function send() {
  queued = false;
  if (!prepareWorker()) return fallback();
  busy = true;
  worker.postMessage({
    seq,
    language: current,
    content: editor.value,
    theme: theme(),
    tokens: mode === 'tokens',
    integration: playing ? '' : $('.code-example code').textContent,
    full: !Object.hasOwn(examples, current),
  });
  timer = setTimeout(fallback, 4000);
}
function render(themeChange) {
  seq++;
  if (themeChange) recoloring = seq;
  if (!playing) updateExample();
  $('[data-copy=code]').disabled = surface.hidden;
  if (mode === 'compare')
    compare(result, { seq, language: current, theme: theme(), content: editor.value }, themeChange);
  else if (!playing && !themeChange) result.textContent = editor.value ? 'Rendering…' : '';
  const rows = editor.value.split('\n');
  if (lineCount !== rows.length) {
    lineCount = rows.length;
    lines.textContent = Array.from({ length: lineCount }, (_, i) => i + 1).join('\n');
  }
  if (playing && !reduceMotion.matches) {
    const start = Math.max(0, rows.length - strips.length);
    for (const [index, strip] of strips.entries()) {
      const width = rows[start + index]?.length ?? 0;
      const scale = 0.52 + 0.48 * Math.min(1, width / 32) + ' 1';
      if (strip.style.scale !== scale) strip.style.scale = scale;
    }
  }
  if (!playing && !themeChange) {
    preview.textContent = editor.value;
    $('#time').textContent = '';
  }
  stream.disabled = !editor.value && !playing;
  $('#hint').textContent = surface.hidden
    ? mode === 'html'
      ? 'Escaped HTML'
      : 'Syntax tokens'
    : !playing && !editor.value
      ? 'Waiting for code'
      : playing
        ? 'Streaming…'
        : editor.value.length === editor.maxLength
          ? '16,000 character limit'
          : 'Edit the code to try it';
  sync();
  if (!playing && !editor.value) {
    queued = false;
    return;
  }
  if (busy) queued = true;
  else send();
  if (themeChange && worker) {
    themeChange.push(new Promise(resolve => worker.addEventListener('message', resolve, { once: true })));
  }
}
function stop() {
  if (!playing) return;
  clearTimeout(tickTimer);
  resetStrips();
  editor.value = playing;
  playing = undefined;
  editor.readOnly = false;
  $('#stream span').textContent = 'Stream';
  $('#stream path').setAttribute('d', 'M6 4 20 12 6 20Z');
  render();
}
stream.onclick = () => {
  if (playing) return stop();
  setMode('preview');
  if (!editor.value) return editor.focus();
  if (!reduceMotion.matches) {
    $('.fly').animate(
      [{ translate: '0 0' }, { translate: '14px -8px', offset: 0.42 }, { translate: '0 0' }],
      { duration: 520, easing: 'ease-in-out' },
    );
  }
  playing = editor.value;
  const chars = Array.from(playing);
  const duration = Math.min(4500, Math.max(1200, chars.length * 13));
  const start = performance.now();
  let end = 0;
  editor.scrollTop = editor.scrollLeft = 0;
  let prefix = '';
  editor.readOnly = true;
  $('#stream span').textContent = 'Finish';
  $('#stream path').setAttribute('d', 'M5 5h14v14H5Z');
  // Render only when the next chunk is due, independent of the screen refresh rate.
  function step() {
    const elapsed = performance.now() - start;
    if (elapsed >= duration) return stop();
    const next = Math.max(1, Math.ceil((chars.length * elapsed) / duration));
    if (next > end) {
      prefix += chars.slice(end, next).join('');
      end = next;
      editor.value = prefix;
      render();
      editor.scrollTop = editor.scrollHeight;
    }
    tickTimer = setTimeout(step, 48);
  }
  step();
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop();
});

// Keep DOM focus in the search box so typing continues after arrow navigation.
let active;
const optionsById = new Map();
function languageOption(item) {
  if (optionsById.has(item.id)) return optionsById.get(item.id);
  const option = document.createElement('div');
  option.id = 'lang-' + item.id;
  option.dataset.id = item.id;
  option.setAttribute('role', 'option');
  option.textContent = item.name;
  const suffix = document.createElement('small');
  suffix.textContent = item.id;
  suffix.setAttribute('aria-hidden', 'true');
  option.append(suffix);
  optionsById.set(item.id, option);
  return option;
}
function highlightOption(option) {
  active?.setAttribute('aria-selected', 'false');
  active = option;
  if (!active) {
    search.removeAttribute('aria-activedescendant');
    return;
  }
  active.setAttribute('aria-selected', 'true');
  search.setAttribute('aria-activedescendant', active.id);
  active.scrollIntoView({ block: 'nearest' });
}
function accept(option) {
  if (!option) return;
  selectLanguage(option.dataset.id);
  dialog.close();
}
function filter() {
  const query = search.value.trim().toLowerCase();
  const options = [];
  for (const item of languages) {
    const terms = [item.id, item.name.toLowerCase(), ...item.aliases];
    if (!terms.some((term) => term.includes(query))) continue;
    const option = languageOption(item);
    if (terms.includes(query)) options.unshift(option);
    else options.push(option);
  }
  list.replaceChildren(...options);
  list.scrollTop = 0;
  $('#empty').textContent = options.length ? '' : 'No language found';
  highlightOption(query ? list.firstElementChild : document.getElementById('lang-' + current));
  if (!query && active) {
    // Start on a whole row with context above and below the current language.
    const height = active.getBoundingClientRect().height;
    const above = Math.floor(list.clientHeight / height / 2);
    list.scrollTop = Math.max(0, (options.indexOf(active) - above) * height);
  }
}
list.onclick = (event) => accept(event.target.closest('[role=option]'));
choose.onclick = () => {
  search.value = '';
  // Native dialog restores the opener synchronously, including on touch browsers
  // where clicking a button does not normally focus it.
  choose.focus({ preventScroll: true });
  document.documentElement.style.setProperty(
    '--gutter',
    window.innerWidth - document.documentElement.clientWidth + 'px',
  );
  dialog.showModal();
  filter();
};
$('#close').onclick = () => dialog.close();
dialog.onclick = (event) => {
  const box = dialog.getBoundingClientRect();
  if (
    event.target === dialog &&
    (event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom)
  )
    dialog.close();
};
search.oninput = filter;
search.onkeydown = (event) => {
  if (event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return;
  const key = event.key;
  if (!['Escape', 'Enter', 'ArrowDown', 'ArrowUp'].includes(key)) return;
  event.preventDefault();
  if (key === 'Escape') return dialog.close();
  if (key === 'Enter') return accept(active);
  const down = key === 'ArrowDown';
  const next = down ? active?.nextElementSibling : active?.previousElementSibling;
  highlightOption(next ?? (down ? list.firstElementChild : list.lastElementChild));
};
$('.languages').onkeydown = (event) => {
  if (mobile.matches) return;
  const controls = [...tabs, choose];
  const index = controls.indexOf(event.target);
  if (index < 0) return;
  const targets = {
    ArrowLeft: (index + controls.length - 1) % controls.length,
    ArrowRight: (index + 1) % controls.length,
    Home: 0,
    End: controls.length - 1,
  };
  if (!Object.hasOwn(targets, event.key)) return;
  event.preventDefault();
  controls[targets[event.key]].focus();
};
for (const tab of tabs) tab.onclick = () => selectLanguage(tab.dataset.id);
window.addEventListener('hayasa-theme', event => render(event.detail));
function updateExample() {
  $('.code-example code').textContent = integration(current, editor.value, theme());
}
function setMode(next) {
  if (next === 'compare' && $('button[data-mode="compare"]').disabled) next = 'preview';
  if (next === mode) return;
  stop();
  release();
  mode = next;
  demo.dataset.mode = mode;
  result.hidden = mode === 'preview';
  result.tabIndex = 0;
  result.setAttribute('aria-label', mode === 'compare' ? 'Shiki' : mode);
  surface.hidden = mode === 'html' || mode === 'tokens';
  for (const b of document.querySelectorAll('button[data-mode]')) {
    b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
  }
  $('[data-copy=code]').title = surface.hidden ? 'Copy ' + mode : 'Copy code';
  $('[data-copy=code]').setAttribute('aria-label', $('[data-copy=code]').title);
  render();
}
for (const button of document.querySelectorAll('button[data-mode]')) {
  button.onclick = () => setMode(button.dataset.mode);
}
$('#reset').onclick = () => selectLanguage(current, true);
const sharing = $('#sharing');
$('#share').onclick = () => {
  const params = new URLSearchParams({ lang: current, code: playing ?? editor.value, view: mode });
  $('#sharing input').value = location.origin + '/#' + params;
  sharing.showModal();
};
$('#sharing .top button').onclick = () => sharing.close();
$('#sharing .primary').onclick = async () => {
  const input = $('#sharing input');
  try {
    await navigator.clipboard.writeText(input.value);
    sharing.close();
    $('#message').textContent = 'Link copied';
    setTimeout(() => ($('#message').textContent = ''), 1800);
  } catch {
    input.select();
  }
};
for (const button of document.querySelectorAll('[data-copy]')) {
  let resetIcon;
  button.onclick = async () => {
    const text =
      button.dataset.copy === 'install'
        ? $('.install code').textContent
        : surface.hidden
          ? result.textContent
          : (playing ?? editor.value);
    try {
      await navigator.clipboard.writeText(text);
      button.querySelector('use').setAttribute('href', '#check');
      animate(button.querySelector('svg'), [
        { transform: 'scale(.65)' },
        { transform: 'scale(1.16)', offset: 0.65 },
        { transform: 'none' },
      ]);
      clearTimeout(resetIcon);
      resetIcon = setTimeout(() => button.querySelector('use').setAttribute('href', '#copy'), 1600);
      $('#message').textContent = 'Copied';
    } catch {
      if (button.dataset.copy === 'code' && surface.hidden) getSelection().selectAllChildren(result);
      else if (button.dataset.copy === 'code') editor.select();
      else getSelection().selectAllChildren($('.install code'));
      $('#message').textContent = 'Use your device’s Copy command';
    }
    clearTimeout(notification);
    notification = setTimeout(() => ($('#message').textContent = ''), 1800);
  };
}
// Textareas match :focus-visible even on a mouse click. The caret is
// enough for pointer input. Keep a clear outline when tabbing into code.
editor.onpointerdown = () => surface.classList.add('pointer');
editor.onblur = () => surface.classList.remove('pointer');
editor.oninput = () => {
  drafts.set(current, editor.value);
  render();
};
editor.onscroll = sync;
editor.readOnly = false;
mobile.onchange = () => {
  const tabFocused = tabs.includes(document.activeElement);
  updateTabs();
  if (mobile.matches && tabFocused) choose.focus({ preventScroll: true });
};
updateTabs();
// The build already highlighted the example. Only restored form values need a new preview.
if (editor.value !== editor.defaultValue) {
  drafts.set(current, editor.value);
  render();
}
editor.addEventListener('focus', prepareWorker, { once: true });

// Warm a visible editor after page load so the first paste need not wait for the network.
window.addEventListener(
  'load',
  () => {
    if (worker || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      prepareWorker();
    });
    observer.observe(surface);
  },
  { once: true },
);
if (theme() === 'dark') render([]);
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    location.assign('/docs#search');
  }
});
async function openLink() {
  const params = new URLSearchParams(location.hash.slice(1));
  const lang = params.get('lang');
  if (!languages.some((item) => item.id === lang)) return;
  const source = params.get('code');
  if (source?.length > editor.maxLength) {
    $('#hint').textContent = 'Shared code exceeds 16,000 characters';
    return;
  }
  await selectLanguage(lang, false, source);
  const view = params.get('view');
  setMode(['html', 'tokens', 'compare'].includes(view) ? view : 'preview');
  demo.scrollIntoView({ block: 'center' });
}
window.addEventListener('hashchange', openLink);
openLink();
const section = new IntersectionObserver(
  (entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        section.unobserve(entry.target);
        if (entry.target.id === 'benchmarks')
          import(new URL('./charts.js?v=' + __HAYASA_VERSION__, import.meta.url).href).then((m) => m.init()).catch(() => {});
        else import('./chat.js').then((m) => m.init());
      }
  },
  { rootMargin: '350px' },
);
section.observe($('#benchmarks'));
section.observe($('.chat'));
