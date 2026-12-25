import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { codeLanguages } from '../dist/language-catalog.js';
import { canStream } from '../dist/engine.js';
import { grammarFor } from '../dist/highlight.js';
import { isDocument } from '../dist/document-syntax.js';
import { paintRules } from '../dist/paint-rules.js';
import { compact as extensions } from './compact-rules.mjs';
import { colors, lexicons } from './grammar-tables.mjs';
import { languages } from '../lib/lang.js';

const directory = new URL('../dist/languages/', import.meta.url);
const native = new Set(languages.map(({ id }) => id));
const direct = new Set(['javascript', 'typescript', 'python', 'sql', 'css', 'html', 'rust', 'json']);
// The lexer needs only IDs and aliases. Let bundlers drop the display names
// unless the consumer imports codeLanguages.
const lookup = codeLanguages.map(({ id, aliases }) => {
  const names = [id, ...aliases];
  if (names.some(name => /[ |]/.test(name))) throw new Error('Invalid language lookup');
  return names.join(' ');
}).join('|');
const ids = new URL('../language-ids.js', directory);
const source = await readFile(ids, 'utf8');
const compact = source.replace(/^import languages from [\s\S]*?^const rows = .*;$/m,
  'const rows = ' + JSON.stringify(lookup) + '.split("|");');
if (compact === source) throw new Error('Missing language lookup');
await writeFile(new URL('../languages.json', directory), JSON.stringify(codeLanguages));
await writeFile(ids, compact);

await mkdir(directory);
for (const { id } of codeLanguages) {
  if (!/^[a-z0-9_-]+$/.test(id)) throw new Error('Invalid language ID');
  if (direct.has(id)) {
    const entry = id === 'javascript' || id === 'typescript' ? 'direct-script' : 'direct';
    await writeFile(new URL(id + '.js', directory), [
      "import { display } from '../rows.js';",
      "import { packet } from '../packet.js';",
      "import { renderRows } from '../render-rows.js';",
      `import { ${id}Rows } from '../${entry}.js';`,
      bindings(id + 'Rows'),
      "",
    ].join('\n'));
    continue;
  }
  const grammar = isDocument(id) ? documentGrammar() : isolatedGrammar(id);
  const stream = canStream(grammarFor(id));
  const paint = paintRules[id] ? colors.select([id]) : null;
  const bareDocument = isDocument(id) && !paint;
  const visitor = stream ? 'streamRows' : bareDocument ? 'visitDocument' : 'visitLines';
  const source = `import { display } from '../rows.js';
import { packet } from '../packet.js';
import { renderRows } from '../render-rows.js';
import { ${visitor} } from '../engine.js';
${grammar.imports}
${paint?.imports ?? ''}
const grammar = {
  id: ${JSON.stringify(id)}, ${paint ? 'paint:' + paint.values[0] + ',' : ''}
  ${grammar.options}
};
const visit = (code, emit) =>
  ${stream ? 'streamRows(code, grammar.id, grammar.preset(grammar.id), emit)' : visitor + '(code, grammar, emit)'};
${bindings('visit')}
`;
  await writeFile(new URL(id + '.js', directory), source);
}

await writeFile(new URL('../language-entry.d.ts', directory), `import type { display } from './rows.js';
import type { HighlightInput, HighlightPacket } from './packet.js';
type Input = Omit<HighlightInput, 'language'>;
export declare function highlightSyntax(code: string, mode?: 'tokens' | 'display'): ReturnType<typeof display>;
export declare function tokenizeCode(input: Input): HighlightPacket;
export declare function renderHtml(input: Input): string;
`);

// A separate binding keeps HTML formatting out of packet-only imports.
function bindings(visit) {
  return [
    "export function highlightSyntax(code, mode) { return display(code, " + visit + ", mode); }",
    "export function tokenizeCode({ content, theme }) { return packet(content, theme, " + visit + "); }",
    "export function renderHtml({ content, theme }) { return renderRows(content, theme, " + visit + "); }",
  ].join('\n');
}

// Fences can select any language. Keep all lexical presets but only the
// document's own context paint table, matching the full renderer.
function documentGrammar() {
  return {
    imports: "import { documentLines } from '../document-syntax.js';\nimport { preset } from '../presets.js';",
    options: 'preset, document: documentLines,',
  };
}

function isolatedGrammar(id) {
  const rules = {};
  const bases = new Set();
  function add(key) {
    if (native.has(key)) bases.add(key);
    else if (extensions[key] && !Object.hasOwn(rules, key)) {
      rules[key] = extensions[key];
      add(extensions[key][0]);
    }
  }
  add(id);
  if (id === 'hurl') {
    for (const body of ['xml', 'json', 'graphql', 'html']) add(body);
  }
  const imports = ["import { createResolver } from '../resolver.js';"];
  const names = Object.keys(rules);
  const { imports: lexical, values } = lexicons.select(names);
  const entries = names.map((name, i) => JSON.stringify(name) + ':' + values[i]);
  if (names.length) imports.push(lexical);
  const configs = [];
  for (const base of bases) {
    const name = 'base' + configs.length;
    imports.push(`import * as ${name} from '../../lib/lang/${base}.js';`);
    configs.push(`{ id: '${base}', config: ${name} }`);
  }
  return { imports: imports.join('\n'), options: `preset: createResolver({${entries.join(",")}}, [${configs.join(', ')}]),` };
}
