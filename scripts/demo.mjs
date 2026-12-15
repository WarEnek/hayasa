import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

async function bundle(entry, define = {}) {
  const result = await build({
    entryPoints: [entry],
    bundle: true,
    minify: true,
    write: false,
    target: 'es2022',
    platform: 'browser',
    format: 'iife',
    define,
  });
  return result.outputFiles[0].text;
}

const [template, worker, mascot, license, notices] = await Promise.all([
  readFile('examples/playground.html', 'utf8'),
  bundle('./dist/worker.js'),
  readFile('.github/hayasa.svg', 'utf8'),
  readFile('LICENSE', 'utf8'),
  readFile('NOTICE.md', 'utf8'),
]);
const js = await bundle('examples/playground.mjs', { WORKER_SOURCE: JSON.stringify(worker) });
if (/<\/script/i.test(js)) throw new Error('Unsafe inline script delimiter');
await mkdir('artifacts', { recursive: true });
const licenses = [license, notices].join('\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const page = template.replace('<!-- mascot -->', () => mascot)
  .replace('<!-- notices -->', () => licenses).replace('/* playground */', () => js);
await writeFile('artifacts/hayasa-demo.html', page);
console.log('Open artifacts/hayasa-demo.html in a browser.');
