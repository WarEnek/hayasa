import { mkdir, writeFile } from 'node:fs/promises';
import { codeLanguages } from '../dist/language-catalog.js';
import { isDocument } from '../dist/document-syntax.js';
import { paintRules } from '../dist/paint-rules.js';
import { extensions } from '../dist/rules.js';
import { languages } from '../lib/lang.js';

const directory = new URL('../dist/languages/', import.meta.url);
const native = new Set(languages.map(({ id }) => id));
await mkdir(directory);
for (const { id } of codeLanguages) {
  if (!/^[a-z0-9_-]+$/.test(id)) throw new Error('Invalid language ID');
  const grammar = isDocument(id) ? documentGrammar() : isolatedGrammar(id);
  const source = `import { bindLanguage } from '../language.js';
${grammar.imports}
export const { highlightSyntax, tokenizeCode } = bindLanguage({
  id: ${JSON.stringify(id)}, paint: ${JSON.stringify(paintRules[id])},
  ${grammar.options}
});
`;
  await writeFile(new URL(id + '.js', directory), source);
}

await writeFile(new URL('../language-entry.d.ts', directory), `import type { bindLanguage } from './language.js';
type Language = ReturnType<typeof bindLanguage>;
export declare const highlightSyntax: Language['highlightSyntax'];
export declare const tokenizeCode: Language['tokenizeCode'];
`);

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
