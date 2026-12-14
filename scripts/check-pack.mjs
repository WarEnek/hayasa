import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const temp = mkdtempSync(join(tmpdir(), 'hayasa-consumer-'));
const metadata = JSON.parse(readFileSync('package.json', 'utf8'));
assert.equal(metadata.name, '@warenek/hayasa');
assert.equal(metadata.publishConfig.access, 'restricted');
assert.equal(metadata.publishConfig.registry, 'https://registry.npmjs.org/');
for (const key of ['dependencies', 'optionalDependencies', 'peerDependencies', 'bundledDependencies']) {
  assert.equal(Object.keys(metadata[key] ?? {}).length, 0, key);
}
for (const hook of ['preinstall', 'install', 'postinstall', 'prepare', 'prepublish', 'prepublishOnly', 'publish', 'postpublish']) {
  assert.equal(metadata.scripts[hook], undefined, hook);
}

function npm(args, cwd) {
  const options = { cwd, encoding: 'utf8' };
  if (process.platform === 'win32') {
    const cli = join(dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js');
    return execFileSync(process.execPath, [cli, ...args], options);
  }
  return execFileSync('npm', args, options);
}

try {
  mkdirSync('artifacts', { recursive: true });
  const [archive] = JSON.parse(npm(['pack', '--ignore-scripts', '--json', '--pack-destination', 'artifacts'], '.'));
  assert.equal(archive.name, metadata.name);
  assert.equal(archive.version, metadata.version);
  assert.equal(archive.filename, 'warenek-hayasa-' + metadata.version + '.tgz');
  assert.ok(archive.size <= 180000, 'Tarball exceeds 180 kB');
  const files = new Set(archive.files.map(file => file.path));
  for (const file of files) {
    assert.match(file, /^(?:package\.json|README\.md|NOTICE\.md|(?:lib|dist)\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:js|d\.ts)|dist\/(?:languages|palettes)\.json)$/);
  }
  for (const file of ['NOTICE.md', 'README.md', 'dist/worker.js', 'dist/index.d.ts']) assert.ok(files.has(file), file);
  const path = join('artifacts', archive.filename);
  const digest = createHash('sha256').update(readFileSync(path)).digest('hex');
  console.log(archive.size, 'bytes', files.size, 'files', digest);
  copyFileSync(path, join(temp, 'package.tgz'));
  writeFileSync(join(temp, 'package.json'), '{"private":true,"type":"module"}');
  npm(['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', './package.tgz'], temp);
  copyFileSync('test/consumer.mts', join(temp, 'consumer.mts'));
  execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--ignoreConfig', '--strict', '--noEmit',
    '--target', 'es2022', '--module', 'nodenext', join(temp, 'consumer.mts')], { stdio: 'inherit' });
  copyFileSync('scripts/consumer.mjs', join(temp, 'consumer.mjs'));
  execFileSync(process.execPath, [join(temp, 'consumer.mjs')], { timeout: 60000, stdio: 'inherit' });
  copyFileSync(path, 'artifacts/hayasa.tgz');
  writeFileSync('artifacts/hayasa.sha256', digest + '  hayasa.tgz\n');
} finally {
  rmSync(temp, { recursive: true, force: true });
}
