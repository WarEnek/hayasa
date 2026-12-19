import { setupSnippets } from './common.js';
import { liveExample } from './live.js';

setupSnippets();
if (location.pathname.startsWith('/languages/')) liveExample(location.pathname.split('/')[2]);
const $ = (s) => document.querySelector(s);
const mobile = matchMedia('(max-width: 940px)');
const sidebar = $('aside details');
function collapse() {
  sidebar.open = !mobile.matches;
}
collapse();
mobile.onchange = collapse;
const filter = $('#filter');
if (filter) {
  filter.hidden = false;
  const rows = [...document.querySelectorAll('.catalog tbody tr')];
  const data = rows.map((row) => row.textContent.toLowerCase());
  const refresh = () => {
    const term = filter.value.trim().toLowerCase();
    let count = 0;
    rows.forEach((row, i) => {
      row.hidden = !data[i].includes(term);
      if (!row.hidden) count++;
    });
    $('#count').textContent = count
      ? count + ' of ' + rows.length + ' languages'
      : 'No match. Try a name or an alias.';
  };
  filter.oninput = refresh;
  refresh();
}
const dialog = $('#finder');
const input = $('#finder input');
const results = $('#matches');
let entries;
function draw() {
  const q = input.value.toLowerCase().trim();
  const parts = q.split(/\s+/);
  const list = entries
    .map(([title, url, body]) => {
      const heading = title.toLowerCase();
      const text = (title + ' ' + body).toLowerCase();
      const score = heading.startsWith(q)
        ? 3
        : heading.includes(q)
          ? 2
          : parts.every((w) => text.includes(w))
            ? 1
            : 0;
      return { title, url, score };
    })
    .filter((x) => x.score)
    .sort((a, b) => b.score - a.score)
    .slice(0, 20);
  results.replaceChildren(
    ...list.map(({ title, url }) => {
      const link = document.createElement('a');
      link.href = url;
      link.textContent = title;
      link.onclick = () => dialog.close();
      return link;
    }),
  );
  if (!list.length) results.textContent = 'No results. Try a shorter query.';
  results.scrollTop = 0;
}
async function open() {
  dialog.showModal();
  input.value = '';
  input.focus();
  results.textContent = 'Loading…';
  try {
    entries ??= await (await fetch('/search.json')).json();
    draw();
  } catch {
    results.textContent = 'Search unavailable. Reopen to retry.';
  }
}
$('#search').onclick = open;
if (location.hash === '#search') open();
$('#finder button').onclick = () => dialog.close();
input.oninput = () => entries && draw();
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (dialog.open) dialog.close();
    else open();
  } else if (dialog.open && ['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) {
    const links = [...results.querySelectorAll('a')];
    if (!links.length) return;
    if (e.key === 'Enter') {
      if (e.target === input) links[0].click();
      return;
    }
    e.preventDefault();
    const items = [input, ...links];
    items[
      (items.indexOf(e.target) + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
    ].focus();
  }
});
