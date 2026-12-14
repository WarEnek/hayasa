import { mkdir, writeFile } from 'node:fs/promises';
import { codeLanguages } from '../dist/language-catalog.js';
import { canStream } from '../dist/engine.js';
import { grammarFor } from '../dist/highlight.js';
import { isDocument } from '../dist/document-syntax.js';
import { paintRules } from '../dist/paint-rules.js';
import { extensions } from '../dist/rules.js';
import { languages } from '../lib/lang.js';

const directory = new URL('../dist/languages/', import.meta.url);
const native = new Set(languages.map(({ id }) => id));
const direct = { javascript: 'javascriptRows', typescript: 'typescriptRows', python: 'pythonRows', sql: 'sqlRows' };
await mkdir(directory);
for (const { id } of codeLanguages) {
  if (!/^[a-z0-9_-]+$/.test(id)) throw new Error('Invalid language ID');
  if (Object.hasOwn(direct, id)) {
    await writeFile(new URL(id + '.js', directory), [
      "import { bindLanguage } from '../language.js';",
      "import { renderRows } from '../render-rows.js';",
      "import { " + direct[id] + " } from '../direct.js';",
      bindings(direct[id]),
      "",
    ].join('\n'));
    continue;
  }
  const grammar = isDocument(id) ? documentGrammar() : isolatedGrammar(id);
  const stream = canStream(grammarFor(id));
  const paint = paintRules[id] ? '() => (' + JSON.stringify(paintRules[id]()) + ')' : 'undefined';
  const source = `import { bindLanguage } from '../language.js';
import { renderRows } from '../render-rows.js';
import { ${stream ? 'streamRows' : 'visitLines'} } from '../engine.js';
${grammar.imports}
const grammar = {
  id: ${JSON.stringify(id)}, paint: ${paint},
  ${grammar.options}
};
const visit = (code, emit) =>
  ${stream ? 'streamRows(code, grammar.id, grammar.preset(grammar.id), emit)' : 'visitLines(code, grammar, emit)'};
${bindings('visit')}
`;
  await writeFile(new URL(id + '.js', directory), source);
}

await writeFile(new URL('../language-entry.d.ts', directory), `import type { bindLanguage } from './language.js';
type Language = ReturnType<typeof bindLanguage>;
export declare const highlightSyntax: Language['highlightSyntax'];
export declare const tokenizeCode: Language['tokenizeCode'];
export declare function renderHtml(input: Parameters<Language['tokenizeCode']>[0]): string;
`);

// A separate binding keeps HTML formatting out of packet-only imports.
function bindings(visit) {
  return [
    "export const { highlightSyntax, tokenizeCode } = bindLanguage(" + visit + ");",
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
  const configs = [];
  for (const base of bases) {
    const name = 'base' + configs.length;
    imports.push(`import * as ${name} from '../../lib/lang/${base}.js';`);
    configs.push(`{ id: '${base}', config: ${name} }`);
  }
  return { imports: imports.join('\n'), options: `preset: createResolver(${JSON.stringify(rules)}, [${configs.join(', ')}]),` };
}
