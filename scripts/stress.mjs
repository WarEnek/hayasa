import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const cases = [
  ['javascript', 'const total = items.length + 42;\n', [1, 5, 10]],
  ['sql', "SELECT id, status FROM orders WHERE active = true;\n", [1, 5, 10]],
  ['json', '{"data":"', [1, 5, 10]],
  ['markdown', 'Text and **bold** with a link [label](url).\n', [1, 5, 10]],
  ['python', 'def greet(name: str): return str(name)\n', [1, 5, 10]],
  ['python', 'message = f"{name}: {count:04d}"\n', [1, 5, 10]],
];
const [task, size] = process.argv.slice(2);
if (task === undefined) {
  for (const [index, [language, , sizes]] of cases.entries()) {
    for (const mib of sizes) {
      const child = spawnSync(process.execPath, [
        '--max-old-space-size=1536', fileURLToPath(import.meta.url), String(index), String(mib),
      ], { timeout: 30000, encoding: 'utf8' });
      if (child.status === 0) {
        process.stdout.write(child.stdout);
      } else {
        const reason = child.error?.code ?? (child.stderr.includes('heap') ? 'heap limit' : child.stderr.slice(0, 250));
        console.error(JSON.stringify({ language, mib, reason }));
        process.exitCode = 1;
      }
    }
  }
} else {
  const { tokenizeCode } = await import('../dist/index.js');
  const [language, text] = cases[Number(task)];
  const length = Number(size) * 1024 * 1024;
  const content = language === 'json' ? text + 'a'.repeat(length - text.length - 2) + '"}' :
    text.repeat(Math.ceil(length / text.length)).slice(0, length);
  const start = performance.now();
  const { runs, styles } = tokenizeCode({ language, content, theme: 'dark' });
  const ms = Math.round(performance.now() - start);
  // Catch substantial throughput regressions across runner types. The
  // separate process timeout also bounds startup and packet validation.
  if (ms > 1000 + Number(size) * 1000) throw new Error(language + ' exceeded time budget at ' + size + ' MiB');
  const peakMiB = Math.round(process.resourceUsage().maxRSS / 1024);
  // A retained whole-file token graph previously consumed over 500 MiB
  // for the JS and SQL fixtures. Leave room for different V8 builds.
  if (peakMiB > 384) throw new Error('Peak resident memory exceeds 384 MiB');
  let offset = 0;
  for (const word of runs) {
    if (!word) {
      if (offset !== length && content[offset] !== '\n') throw new Error('Invalid line break');
      offset++;
    } else {
      if (!styles[word & 31] || !(word >>> 5)) throw new Error('Invalid run');
      offset += word >>> 5;
    }
  }
  if (offset !== length + 1) throw new Error('Incomplete source');
  console.log(JSON.stringify({ language, mib: Number(size), ms, peakMiB, bytes: runs.byteLength }));
}
