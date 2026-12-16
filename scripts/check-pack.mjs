import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const temp = mkdtempSync(join(tmpdir(), 'hayasa-consumer-'));
const metadata = JSON.parse(readFileSync('package.json', 'utf8'));
assert.equal(metadata.name, '@warenek/hayasa');
assert.equal(metadata.license, 'MIT');
const license = readFileSync('LICENSE', 'utf8');
assert.ok(license.startsWith('MIT License\n'));
assert.ok(license.includes('Permission is hereby granted'));
assert.ok(license.includes('THE SOFTWARE IS PROVIDED'));
const notices = readFileSync('NOTICE.md', 'utf8');
const themeLicense = readFileSync('node_modules/tm-themes/LICENSE', 'utf8').replaceAll('\r\n', '\n').trim();
assert.ok(notices.includes(themeLicense), 'Missing tm-themes license');
for (const author of ['huozhi and Sugar High contributors', '2020 Primer']) {
  assert.ok(notices.includes('Copyright (c) ' + author), 'Missing attribution for ' + author);
}
assert.equal(notices.match(/Permission is hereby granted/g)?.length, 3);
assert.equal(notices.match(/THE SOFTWARE IS PROVIDED/g)?.length, 3);
assert.equal(metadata.publishConfig.access, 'public');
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
  assert.ok(archive.size <= 184000, 'Tarball exceeds 184 kB');
  const files = new Set(archive.files.map(file => file.path));
  for (const file of files) {
    assert.match(file, /^(?:package\.json|LICENSE|README\.md|NOTICE\.md|SECURITY\.md|CHANGELOG\.md|dist\/(?:runtime\/(?:lang\/|presets\/)?|languages\/)?[a-z0-9_-]+\.(?:js|d\.ts)|dist\/(?:languages|palettes)\.json)$/);
  }
  for (const file of ['LICENSE', 'NOTICE.md', 'README.md', 'dist/worker.js', 'dist/index.d.ts', 'dist/eight.js', 'dist/runtime/core.js']) assert.ok(files.has(file), file);
  assert.equal(readFileSync('dist/eight.js', 'utf8'), readFileSync('artifacts/hayasa-eight.js', 'utf8'));
  const readme = readFileSync('README.md', 'utf8');
  assert.ok(readme.includes('npm install ./' + archive.filename), 'README installation command is stale');
  const sample = readFileSync('examples/quickstart.mjs', 'utf8');
  assert.ok(readme.includes(sample.trim()), 'README and quick start differ');
  const overview = readFileSync('.github/README.md', 'utf8');
  assert.ok(overview.includes(sample.trim()), 'GitHub quick start is stale');
  for (const [, target] of overview.matchAll(/(?:\]\(|src=")([^)"#\s]+)/g)) {
    if (!target.startsWith('https://')) {
      assert.ok(readFileSync(join('.github', target)).length > 0, 'Missing GitHub target ' + target);
    }
  }
  const changes = readFileSync('CHANGELOG.md', 'utf8');
  assert.equal(changes.match(/^## (\S+)/m)?.[1], archive.version, 'Missing release notes');
  for (const doc of ['README.md', 'CHANGELOG.md', 'SECURITY.md', 'NOTICE.md']) {
    assert.ok(files.has(doc), doc);
    for (const [, target] of readFileSync(doc, 'utf8').matchAll(/\]\(([^)#\s]+)/g)) {
      if (!target.startsWith('https://')) assert.ok(files.has(target), doc + ' links to missing ' + target);
    }
  }
  const path = join('artifacts', archive.filename);
  const digest = createHash('sha256').update(readFileSync(path)).digest('hex');
  console.log(archive.size, 'bytes', files.size, 'files', digest);
  copyFileSync(path, join(temp, 'package.tgz'));
  writeFileSync(join(temp, 'package.json'), '{"private":true,"type":"module"}');
  npm(['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', './package.tgz'], temp);
  const installed = join(temp, 'node_modules/@warenek/hayasa');
  assert.equal(readFileSync(join(installed, 'LICENSE'), 'utf8'), license);
  assert.equal(readFileSync(join(installed, 'NOTICE.md'), 'utf8'), notices);
  assert.equal(readFileSync(join(installed, 'README.md'), 'utf8'), readme);
  copyFileSync('examples/quickstart.mjs', join(temp, 'quickstart.mjs'));
  const output = execFileSync(process.execPath, ['quickstart.mjs'], { cwd: temp, encoding: 'utf8', timeout: 10000 });
  assert.equal(output.trim(), "[ 'SELECT', ' ', '1' ]");
  copyFileSync('test/consumer.mts', join(temp, 'consumer.mts'));
  execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--ignoreConfig', '--strict', '--noEmit',
    '--target', 'es2022', '--module', 'nodenext', join(temp, 'consumer.mts')], { stdio: 'inherit' });
  copyFileSync('artifacts/hayasa-javascript.mjs', join(temp, 'hayasa-javascript.mjs'));
  copyFileSync('scripts/consumer.mjs', join(temp, 'consumer.mjs'));
  execFileSync(process.execPath, [join(temp, 'consumer.mjs')], { timeout: 60000, stdio: 'inherit' });
  copyFileSync('LICENSE', 'artifacts/LICENSE');
  copyFileSync('NOTICE.md', 'artifacts/NOTICE.md');
  copyFileSync(path, 'artifacts/hayasa.tgz');
  writeFileSync('artifacts/hayasa.sha256', digest + '  hayasa.tgz\n');
} finally {
  rmSync(temp, { recursive: true, force: true });
}
