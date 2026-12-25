import { codeLanguages, languageNames } from '@warenek/hayasa/catalog';
import { visitRuns } from '@warenek/hayasa/decode';
import { tokenizeInWorker } from '@warenek/hayasa/guard';

const get = id => document.getElementById(id);
const language = get('language');
const source = get('source');
const preview = get('preview');
const theme = get('theme');
const sample = get('sample');
const status = get('status');
const examples = new Map([
  ['sql', "SELECT team, COUNT(*) AS members\nFROM contributors\nWHERE active = true\nGROUP BY team\nORDER BY members DESC;"],
  ['typescript', "interface User {\n  name: string\n}\n\nexport function greet(user: User) {\n  return 'Hello, ' + user.name\n}"],
  ['javascript', "const cities = ['Paris', 'Yerevan']\nconst labels = cities.map(city => city.toUpperCase())"],
  ['python', "def greet(name: str) -> str:\n    return f'Hello, {name}!'\n\nprint(greet('Ada'))"],
  ['rust', 'fn main() {\n    let count = 42;\n    println!("{count}");\n}'],
  ['html', '<article>\n  <h1>Local preview</h1>\n</article>'],
  ['markdown', '# Release notes\n\n**Highlights**\n\n~~~sql\nSELECT 1;\n~~~'],
  ['json', '{\n  "enabled": true,\n  "languages": 320\n}'],
]);
for (const { id, name } of codeLanguages) language.add(new Option(name, id));
language.value = 'sql';
source.value = examples.get(language.value);
get('catalog').textContent = codeLanguages.length + ' languages · ' + (languageNames.length - codeLanguages.length) + ' aliases';

// The demo builder embeds the worker so the page needs no server or network access.
const url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: 'text/javascript' }));
// The bundled worker has no imports. Classic workers also work on file URLs.
const createWorker = () => new Worker(url);
let request;
let timer;
function schedule() {
  request?.abort();
  clearTimeout(timer);
  sample.disabled = !examples.has(language.value);
  status.textContent = 'Updating…';
  timer = setTimeout(render, 140);
}

async function render() {
  const controller = new AbortController();
  request = controller;
  const content = source.value;
  const input = { content, language: language.value, theme: theme.value };
  const result = await tokenizeInWorker(createWorker, input, controller.signal);
  if (controller.signal.aborted) return;
  preview.classList.toggle('light', theme.value === 'light');
  if (result.status === 'plain' || result.packet.runs.length > 12000) {
    preview.textContent = content;
    status.textContent = 'Plain text · ' + (result.status === 'plain' ? result.reason : 'preview span limit');
    return;
  }
  const fragment = document.createDocumentFragment();
  let offset = 0;
  const lines = visitRuns(result.packet, content, (_, start, end, paint) => {
    if (start > offset) fragment.append(content.slice(offset, start));
    const span = document.createElement('span');
    span.textContent = content.slice(start, end);
    span.style.color = paint.color;
    if (paint.fontStyle & 1) span.style.fontStyle = 'italic';
    if (paint.fontStyle & 2) span.style.fontWeight = 'bold';
    if (paint.fontStyle & 4) span.style.textDecoration = 'underline';
    fragment.append(span);
    offset = end;
  });
  fragment.append(content.slice(offset));
  preview.replaceChildren(fragment);
  status.textContent = lines + (lines === 1 ? ' line' : ' lines') + ' · ' + result.packet.runs.byteLength + ' bytes of style ranges';
}
source.addEventListener('input', schedule);
language.addEventListener('change', schedule);
theme.addEventListener('change', schedule);
sample.addEventListener('click', () => {
  source.value = examples.get(language.value);
  schedule();
});
window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  clearTimeout(timer);
  request?.abort();
  URL.revokeObjectURL(url);
});
schedule();
