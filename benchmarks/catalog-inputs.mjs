// Reconstruct the pinned corpus from local Git object stores. No project code runs.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const extra = process.argv[4] === '--extra';
const manifest = JSON.parse(readFileSync(new URL(
  extra ? './dev14/extra.json' : './dev12/manifest.json', import.meta.url,
)));
const [root, output] = process.argv.slice(2);
const data = {};
for (const [id, [url, revision, path, bytes, hash]] of Object.entries(manifest)) {
  const repo = join(root, new URL(url).pathname.slice(1));
  const args = path === '@log'
    ? ['log', '-1', '--abbrev=7', id === 'git-commit' ? '--format=%B' : '--format=pick %h %s', revision]
    : ['show', revision + ':' + path];
  let text = execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  if (id === 'splunk') text = text.match(/^search: '(.*)'/m)[1];
  if (id === 'rel') text = [...text.matchAll(/conn\.query\("(def p = .*?)",/g)].at(-1)[1];
  if (id === 'vue-html') text = text.split('<template>')[1].split('</template>')[0];
  text = text.replaceAll('\r\n', '\n');
  const chars = Array.from(text);
  if (!extra && chars.length > 16000) {
    const prefix = chars.slice(0, 16000).join('');
    text = prefix.includes('\n') ? prefix.slice(0, prefix.lastIndexOf('\n')) : prefix;
  }
  if (Buffer.byteLength(text) !== bytes || createHash('sha256').update(text).digest('hex') !== hash) {
    throw Error('Content mismatch for ' + id);
  }
  data[id] = text;
}
writeFileSync(output, JSON.stringify(data));
