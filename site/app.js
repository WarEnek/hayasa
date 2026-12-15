import { examples } from './examples.js';
import { more } from './more.js';
import languages from '../dist/languages.json';

const $ = (selector) => document.querySelector(selector);
const editor = $('textarea');
const preview = $('#preview');
const lines = $('#lines');
const demo = $('.demo');
const choose = $('.choose');
const dialog = $('dialog');
const search = $('input');
const stream = $('#stream');
const tabs = [...document.querySelectorAll('.tab')];
const strips = [...document.querySelectorAll('.strips i')];
const reduceMotion = matchMedia('(prefers-reduced-motion:reduce)');
const mobile = matchMedia('(max-width:680px)');
const drafts = new Map(Object.entries({ ...examples, ...more }));
let current = 'typescript';
let seq = 0;
let timer, worker, playing, notification, frame;
let queued = false;
let busy = false;

function updateTabs() {
  const pinned = tabs.some((tab) => tab.dataset.id === current);
  for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.id === current));
  $('.choose span').textContent =
    pinned && !mobile.matches ? 'More' : languages.find((item) => item.id === current).name;
  choose.setAttribute('aria-label', $('.choose span').textContent + ' · Choose a language');
  choose.setAttribute('aria-pressed', String(!pinned || mobile.matches));
}
function selectLanguage(id) {
  stop();
  current = id;
  editor.value = drafts.get(id) ?? '';
  editor.placeholder = 'Paste ' + languages.find((item) => item.id === id).name + ' code here';
  editor.scrollTop = editor.scrollLeft = 0;
  updateTabs();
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
  if (!reduceMotion.matches) {
    const segments = editor.value.split('\n').slice(-8);
    strips.forEach((strip, index) => {
      const width = segments[index]?.length ?? 0;
      strip.style.scale = playing ? 0.52 + 0.48 * Math.min(1, width / 32) + ' 1' : '';
    });
  }
  $('#time').textContent = data.ms < 0.01 ? '< 0.01 ms' : data.ms.toFixed(2) + ' ms';
  sync();
}
function send() {
  queued = false;
  if (!worker) {
    try {
      worker = new Worker('./worker.js', { type: 'module' });
    } catch {
      return fallback();
    }
    worker.onmessage = receive;
    worker.onerror = fallback;
    worker.onmessageerror = fallback;
  }
  busy = true;
  worker.postMessage({
    seq,
    language: current,
    content: editor.value,
    theme: demo.classList.contains('dark') ? 'dark' : 'light',
    full: !Object.hasOwn(examples, current),
  });
  timer = setTimeout(fallback, 4000);
}
function render() {
  seq++;
  const count = editor.value.split('\n').length;
  lines.textContent = Array.from({ length: count }, (_, i) => i + 1).join('\n');
  if (!playing) preview.textContent = editor.value;
  if (!playing) $('#time').textContent = '';
  stream.disabled = !editor.value && !playing;
  $('#hint').textContent =
    !playing && !editor.value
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
}
function stop() {
  if (!playing) return;
  cancelAnimationFrame(frame);
  editor.value = playing;
  playing = undefined;
  editor.readOnly = false;
  $('#stream span').textContent = 'Stream';
  $('#stream path').setAttribute('d', 'M6 4 20 12 6 20Z');
  render();
}
stream.onclick = () => {
  if (playing) return stop();
  if (!editor.value) return editor.focus();
  playing = editor.value;
  const chars = Array.from(playing);
  const duration = Math.min(4500, Math.max(1200, chars.length * 13));
  const start = performance.now();
  let previous = -1;
  editor.readOnly = true;
  $('#stream span').textContent = 'Finish';
  $('#stream path').setAttribute('d', 'M5 5h14v14H5Z');
  function step(now) {
    if (now - start >= duration) return stop();
    const tick = Math.floor(Math.max(0, now - start) / 48);
    if (tick !== previous) {
      previous = tick;
      editor.value = chars
        .slice(0, Math.max(1, Math.ceil((chars.length * (now - start)) / duration)))
        .join('');
      render();
      editor.scrollTop = editor.scrollHeight;
    }
    frame = requestAnimationFrame(step);
  }
  frame = requestAnimationFrame(step);
};
function filter() {
  const query = search.value.trim().toLowerCase();
  const buttons = [];
  const exact = (item) => [item.name.toLowerCase(), item.id, ...item.aliases].includes(query);
  const choices = query ? [...languages].sort((a, b) => Number(exact(b)) - Number(exact(a))) : languages;
  for (const item of choices) {
    if (![item.id, item.name, ...item.aliases].some((text) => text.toLowerCase().includes(query)))
      continue;
    const button = document.createElement('button');
    button.textContent = item.name;
    const suffix = document.createElement('small');
    suffix.textContent = item.id;
    button.append(suffix);
    button.onclick = () => {
      dialog.close();
      selectLanguage(item.id);
      editor.focus({ preventScroll: true });
    };
    buttons.push(button);
  }
  $('#list').replaceChildren(...(buttons.length ? buttons : ['No language found']));
  $('#list').scrollTop = 0;
}
choose.onclick = () => {
  search.value = '';
  filter();
  dialog.showModal();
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
  if (event.key === 'Escape') {
    event.preventDefault();
    dialog.close();
    return;
  }
  const first = $('#list button');
  if (event.key === 'Enter') first?.click();
  if (event.key === 'ArrowDown') first?.focus();
};
for (const tab of tabs) tab.onclick = () => selectLanguage(tab.dataset.id);
$('#theme').onclick = () => {
  const dark = demo.classList.toggle('dark');
  $('#theme use').setAttribute('href', dark ? '#sun' : '#moon');
  $('#theme').title = 'Switch to ' + (dark ? 'light' : 'dark') + ' code theme';
  $('#theme').setAttribute('aria-label', $('#theme').title);
  render();
};
for (const button of document.querySelectorAll('[data-copy]')) {
  button.onclick = async () => {
    const text =
      button.dataset.copy === 'install' ? $('.install code').textContent : (playing ?? editor.value);
    try {
      await navigator.clipboard.writeText(text);
      button.querySelector('use').setAttribute('href', '#check');
      setTimeout(() => button.querySelector('use').setAttribute('href', '#copy'), 1600);
      $('#message').textContent = 'Copied';
    } catch {
      if (button.dataset.copy === 'code') editor.select();
      else getSelection().selectAllChildren($('.install code'));
      $('#message').textContent = 'Use your device’s Copy command';
    }
    clearTimeout(notification);
    notification = setTimeout(() => ($('#message').textContent = ''), 1800);
  };
}
editor.oninput = () => {
  drafts.set(current, editor.value);
  render();
};
editor.onscroll = sync;
editor.readOnly = false;
mobile.onchange = updateTabs;
selectLanguage(current);
