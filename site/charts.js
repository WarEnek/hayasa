const $ = (s) => document.querySelector(s);
const metrics = {
  cold: ['ms', 'Import through first JavaScript block in Node.js.'],
  first: ['ms', 'Import through the first render of all eight files in Node.js.'],
  start: ['ms', 'Replace the first character of each of eight files in Node.js.'],
  middle: ['ms', 'Replace one character at the midpoint of each of eight files in Node.js.'],
  warm: ['ms', 'Eight unchanged files after four warmups in Node.js. Hayasa can reuse paint ranges.'],
  edited: ['ms', 'Eight files in Node.js with one more trailing space per file on each pass.'],
  memory: ['MiB', 'Retained JavaScript heap after garbage collection.'],
  gzip: ['kB', 'Minified browser adapters with eight languages, gzip. External CSS excluded.'],
  languages: ['', 'Full package catalogs, including standalone formats and dialects. Aliases and internal helpers excluded. Both Hayasa builds share one catalog.'],
  local: ['ms', 'This browser only. Median of seven batches of five warm passes over eight unchanged examples. Hayasa can reuse paint ranges.'],
};
function run(file) {
  return new Promise((resolve, reject) => {
    const worker = new Worker('/measure.js', { type: 'module' });
    const stop = () => {
      worker.terminate();
      clearTimeout(timer);
      reject();
    };
    const timer = setTimeout(stop, 30000);
    worker.onerror = stop;
    worker.onmessage = ({ data }) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(data);
    };
    worker.postMessage('/' + file);
  });
}
export async function init() {
  const rows = await (await fetch('/charts.json?v=' + __HAYASA_VERSION__)).json();
  const metricsButtons = document.querySelectorAll('[data-metric]');
  let key = 'cold';
  const visible = () => rows.filter(row => row.input.checked && (key !== 'languages' || row.languages));
  function draw() {
    const [unit, note] = metrics[key];
    for (const b of metricsButtons) b.setAttribute('aria-pressed', String(b.dataset.metric === key));
    const catalog = key === 'languages';
    $('#metric-note').textContent = note + (catalog ? ' Larger catalogs appear first.' : ' Lower is better.');
    for (const row of rows) row.input.parentElement.hidden = catalog && !row.languages;
    const list = visible().sort((a, b) => catalog ? b.languages - a.languages : (a[key] ?? Infinity) - (b[key] ?? Infinity));
    const max = Math.max(0.001, ...list.map((row) => row[key] || 0));
    $('#plot').replaceChildren(
      ...list.map((row) => {
        const el = document.createElement('div');
        const value = row[key];
        const number = document.createElement('span');
        number.textContent =
          value == null
            ? row.failed
              ? 'Unavailable'
              : '—'
            : catalog ? String(value) : (key === 'gzip' ? value / 1000 : value).toFixed(2) + ' ' + unit;
        const bar = document.createElement('i');
        bar.style.width = ((value || 0) / max) * 100 + '%';
        bar.style.background = 'var(--' + row.color + ')';
        const name = catalog && row.name === 'Shiki JS' ? 'Shiki' : row.name;
        el.title = name + ' ' + row.version;
        el.append(name, number, bar);
        return el;
      }),
    );
  }
  rows.forEach((row, i) => {
    row.color = ['blue', 'compact', 'red', 'gold', 'pink', 'teal', 'violet'][i];
    const label = document.createElement('label');
    row.input = document.createElement('input');
    row.input.type = 'checkbox';
    row.input.checked = true;
    row.input.disabled = row.name === 'Hayasa';
    row.input.onchange = draw;
    label.append(row.input, row.name + ' ' + row.version);
    $('#engines').append(label);
  });
  for (const button of metricsButtons)
    button.onclick = () => {
      key = button.dataset.metric;
      draw();
    };
  $('#run').onclick = async () => {
    const button = $('#run');
    button.disabled = true;
    key = 'local';
    const chosen = visible();
    for (const row of rows) {
      delete row.local;
      delete row.failed;
    }
    $('[data-metric=local]').hidden = false;
    draw();
    for (const row of chosen) {
      $('#local').textContent = 'Testing ' + row.name + '…';
      try {
        row.local = await run(row.file);
      } catch {
        row.failed = true;
      }
      draw();
    }
    button.disabled = false;
    $('#local').textContent =
      'Finished ' +
      chosen.filter((row) => !row.failed).length +
      ' of ' +
      chosen.length +
      '. Imports, network and paint excluded.';
  };
  draw();
  $('#charts table').hidden = true;
  for (const node of document.querySelectorAll('.controls')) node.hidden = false;
}
