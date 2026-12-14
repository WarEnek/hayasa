import dark from 'tm-themes/themes/github-dark.json' with { type: 'json' };
import light from 'tm-themes/themes/github-light.json' with { type: 'json' };
import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../src/palettes.json', import.meta.url);
const colors = JSON.stringify({ dark: palette(dark), light: palette(light) }, null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (readFileSync(file, 'utf8').replaceAll('\r\n', '\n') !== colors) {
    throw new Error('Palette data is stale. Run pnpm palettes.');
  }
} else {
  writeFileSync(file, colors);
}

function palette(theme) {
  const base = theme.colors['editor.foreground'];
  function color(scope) {
    return (
      theme.tokenColors.find((rule) =>
        typeof rule.scope === 'string' ? rule.scope === scope : rule.scope?.includes(scope),
      )?.settings.foreground ?? base
    );
  }
  return {
    plainNumber: base,
    operatorNumber: color('keyword'),
    stringNumber: color('string'),
    strongEntity: color('entity'),
    strongKeyword: color('keyword'),
    constantLink: color('constant'),
    keywordLink: color('keyword'),
    deletion: color('invalid.illegal'),
    pattern: color('string.regexp'),
    number: color('constant'),
    keyword: color('keyword'),
    heading: color('constant'),
    link: color('string.other.link'),
    quote: color('entity.name.tag'),
    encoded: color('constant'),
    controlWord: color('constant'),
    implicitKeyword: base,
    declarationKeyword: color('entity'),
    linkTarget: color('entity'),
    bold: base,
    italic: base,
    function: color('entity'),
    typeName: color('entity'),
    attribute: color('entity'),
    componentTag: color('constant'),
    destination: base,
    linkQuote: color('string'),
    interpolation: base,
    invalidEscape: color('invalid.illegal'),
    invalid: color('invalid.illegal'),
    tagDelimiter: base,
    iri: color('entity'),
    operator: color('keyword'),
    added: color('entity.name.tag'),
    removed: color('keyword'),
    key: color('constant'),
    selector: color('entity.name.tag'),
    yamlKey: color('entity.name.tag'),
    variable: color('variable'),
    string: color('string'),
    comment: color('comment'),
    property: color('meta.property-name'),
    class: color('constant'),
    entity: color('entity.name.tag'),
    identifier: base,
    sign: base,
    space: base,
    break: base,
    jsxliterals: base,
  };
}
