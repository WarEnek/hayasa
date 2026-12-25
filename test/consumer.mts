import { createStreamScheduler, streamingSource } from '@warenek/hayasa/stream';
import { createHighlighter } from '@warenek/hayasa/pierre';
import { renderHtml as renderEight } from '@warenek/hayasa/eight';
import { renderHtml as renderCompact } from '@warenek/hayasa/eight/compact';
import { renderHtml } from '@warenek/hayasa/html';
import { createIncrementalHighlighter } from '@warenek/hayasa/incremental';
import { createWorkerSession } from '@warenek/hayasa/session';
import type { PacketResult } from '@warenek/hayasa/guard';
import { type HighlightPacket, tokenizeCode } from '@warenek/hayasa';
import { codeLanguage } from '@warenek/hayasa/catalog';
import { parse, type ParseOptions } from '@warenek/hayasa/core';
import { decodeRuns, visitRuns } from '@warenek/hayasa/decode';
import type { LanguageName } from '@warenek/hayasa/sugar-high';
import { highlightSyntax } from '@warenek/hayasa/full';
import { highlightInWorker, tokenizeInWorker } from '@warenek/hayasa/guard';
import { themes } from '@warenek/hayasa/themes';
import { renderHtml as renderSql, tokenizeCode as sql } from '@warenek/hayasa/languages/sql';
// Exercise the published declarations through package exports, including
// every low-level language module, without skipLibCheck.

const presets = {
  c: import('@warenek/hayasa/lang/c'),
  cpp: import('@warenek/hayasa/lang/cpp'),
  csharp: import('@warenek/hayasa/lang/csharp'),
  css: import('@warenek/hayasa/lang/css'),
  diff: import('@warenek/hayasa/lang/diff'),
  dockerfile: import('@warenek/hayasa/lang/dockerfile'),
  elixir: import('@warenek/hayasa/lang/elixir'),
  glsl: import('@warenek/hayasa/lang/glsl'),
  go: import('@warenek/hayasa/lang/go'),
  graphql: import('@warenek/hayasa/lang/graphql'),
  hcl: import('@warenek/hayasa/lang/hcl'),
  html: import('@warenek/hayasa/lang/html'),
  java: import('@warenek/hayasa/lang/java'),
  javascript: import('@warenek/hayasa/lang/javascript'),
  json: import('@warenek/hayasa/lang/json'),
  kotlin: import('@warenek/hayasa/lang/kotlin'),
  lua: import('@warenek/hayasa/lang/lua'),
  markdown: import('@warenek/hayasa/lang/markdown'),
  php: import('@warenek/hayasa/lang/php'),
  plaintext: import('@warenek/hayasa/lang/plaintext'),
  powershell: import('@warenek/hayasa/lang/powershell'),
  python: import('@warenek/hayasa/lang/python'),
  ruby: import('@warenek/hayasa/lang/ruby'),
  rust: import('@warenek/hayasa/lang/rust'),
  shell: import('@warenek/hayasa/lang/shell'),
  sql: import('@warenek/hayasa/lang/sql'),
  svelte: import('@warenek/hayasa/lang/svelte'),
  swift: import('@warenek/hayasa/lang/swift'),
  toml: import('@warenek/hayasa/lang/toml'),
  typescript: import('@warenek/hayasa/lang/typescript'),
  vue: import('@warenek/hayasa/lang/vue'),
  yaml: import('@warenek/hayasa/lang/yaml'),
  zig: import('@warenek/hayasa/lang/zig'),
} satisfies Record<LanguageName, Promise<ParseOptions>>;

const source = 'const x = 1';
parse(source, await presets.javascript);
const language = codeLanguage('js') ?? 'javascript';
const packet: HighlightPacket = tokenizeCode({ content: source, language, theme: 'dark' });
decodeRuns(packet, source);
sql({ content: 'SELECT 1', theme: 'light' });
highlightSyntax(source, language);
void themes.dark.keyword;
void highlightInWorker;

void tokenizeInWorker;
visitRuns(packet, source, (line, start, end, paint) => {
  const value: string = source.slice(start, end);
  return [line, value, paint.color];
});

const incremental = createIncrementalHighlighter('js', 'dark');
const result: HighlightPacket = incremental.update(source);
const reused: number = incremental.reusedUnits;
incremental.reset();
const session = createWorkerSession(() => new Worker('worker.js'), { idleMs: 500, maxQueue: 10 });
const pending: Promise<PacketResult> = session.tokenize({ content: source, language, theme: 'dark' }, { key: 'a', priority: 1 });
session.dispose();

const html: string = renderHtml({ content: source, language, theme: 'dark' });

const sqlHtml: string = renderSql({ content: 'SELECT 1', theme: 'dark' });
renderCompact({ content: 'const n = 1', language: 'typescript', theme: 'light' });
renderEight({ content: 'const x = 1', language: 'javascript', theme: 'dark' });

const stream = createStreamScheduler(() => new Worker('stream-worker.js'));
stream.request(Symbol(), { language: 'ts', theme: 'dark', content: streamingSource('let x;\n', 'ts') }, rows => rows.flat());
createHighlighter().dispose();
