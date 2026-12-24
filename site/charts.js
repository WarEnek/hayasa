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
  const visible = () => rows.filter((row) => row.input.checked);
  let key = 'cold';
  function draw() {
    const [unit, note] = metrics[key];
    for (const b of metricsButtons) b.setAttribute('aria-pressed', String(b.dataset.metric === key));
    $('#metric-note').textContent = note + ' Lower is better.';
    const list = visible().sort((a, b) => (a[key] ?? Infinity) - (b[key] ?? Infinity));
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
            : (key === 'gzip' ? value / 1000 : value).toFixed(2) + ' ' + unit;
        const bar = document.createElement('i');
        bar.style.width = ((value || 0) / max) * 100 + '%';
        bar.style.background = 'var(--' + row.color + ')';
        el.title = row.name + ' ' + row.version;
        el.append(row.name, number, bar);
        return el;
      }),
    );
  }
  rows.forEach((row, i) => {
    row.color = ['blue', 'red', 'gold', 'pink', 'teal', 'violet'][i];
    const label = document.createElement('label');
    row.input = document.createElement('input');
    row.input.type = 'checkbox';
    row.input.checked = true;
    row.input.disabled = !i;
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
    const chosen = visible();
    for (const row of rows) {
      delete row.local;
      delete row.failed;
    }
    $('[data-metric=local]').hidden = false;
    key = 'local';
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
