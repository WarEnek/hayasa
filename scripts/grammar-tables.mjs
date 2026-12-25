import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { codeLanguages } from '../dist/language-catalog.js';
import { paintRules } from '../dist/paint-rules.js';
import { compact, frequency } from './compact-rules.mjs';

// The full tables use the same row order as the alias lookup. Individual
// modules inline only their own rows and share the same small decoders.
const ids = codeLanguages.map(l => l.id);
const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+,-./<=>?@[]^_{|}~';
const json = JSON.stringify;
// Digits 0..79 stand alone. Larger values use a prefix giving the
// number of complete groups of 80, followed by a single remainder.
function encodeIndex(i) {
  assert.ok(i >= 0 && i < 80 * (alphabet.length - 79));
  return (i < 80 ? '' : alphabet[79 + Math.floor(i / 80)]) + alphabet[i % 80];
}

function popular(values) {
  const counts = new Map();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a));
}

function table(file, encode, decode, dictionaries) {
  const rows = ids.map(id => encode(id) ?? '');
  const code = dictionaries.map((words, i) => {
    const joined = words.join('\t');
    assert.deepEqual(joined.split('\t'), words);
    return 'const d' + i + '=' + json(joined) + '.split("\\t");';
  });
  // Both decoders consume the same digits. Keep one copy in the bundle.
  code.push(file === 'lexicons' ? 'export const alphabet=' + json(alphabet) + ';'
    : 'import { alphabet } from "./lexicons.js";');
  code.push('export function unpack(s){return (' + decode.toString() + ')(s,alphabet,' +
    dictionaries.map((_, i) => 'd' + i).join(',') + ')}');
  const packed = rows.join('\t');
  assert.deepEqual(packed.split('\t'), rows);
  code.push('export const packed=' + json(packed) + ';');
  const path = './' + file + '.js';
  return {
    write: () => writeFile('dist/' + file + '.js', code.join('\n')),
    select(keys) {
      const values = keys.map(key => {
        const row = rows[ids.indexOf(key)];
        assert.ok(row, key);
        return file + 'Decode(' + json(row) + ')';
      });
      return { imports: 'import {unpack as ' + file + 'Decode} from ".' + path + '";', values };
    },
    registry(target) {
      const lazy = file === 'lexicons';
      // The resolver caches presets on first use. Paint factories already
      // defer decoding their selectors until a language is highlighted.
      return [
        'import {ids} from "./language-ids.js";',
        'import {unpack, packed} from "' + path + '";',
        'const rows=Object.create(null);',
        'packed.split("\\t").forEach((s,i)=>{if(s)rows[ids[i]]=' + (lazy ? 's' : 'unpack(s)') + '});',
        'export const ' + target + '=' + (lazy ? 'id=>rows[id]&&unpack(rows[id])' : 'rows') + ';',
      ].join('\n');
    },
  };
}

// Store common keyword sets as sorted dictionary indices. Most gaps
// between adjacent entries fit in one character.
const rules = Object.values(compact);
const bases = popular(rules.map(r => r[0]));
const markers = popular(rules.map(r => r[1]));
const dictionary = [...frequency.keys()].filter(Boolean).sort((a, b) => frequency.get(b) - frequency.get(a)).slice(0, 350);
function decodeRule(row, abc, bases, markers, dictionary) {
  const out = [];
  let index = 0;
  for (let i = 2; i < row.length && row[i] !== ' '; i++) {
    const digit = abc.indexOf(row[i]);
    index += digit < 80 ? digit : (digit - 79) * 80 + abc.indexOf(row[++i]);
    out.push(dictionary[index]);
  }
  return [bases[abc.indexOf(row[0])], markers[abc.indexOf(row[1])],
    (out.join(' ') + row.slice(row.indexOf(' '))).trim()];
}
function encodeRule(id) {
  if (!compact[id]) return;
  return encodeWords(...compact[id]);
}
export function encodeWords(base, marker, words) {
  const list = words.split(' ').filter(Boolean);
  let text = alphabet[bases.indexOf(base)] + alphabet[markers.indexOf(marker)];
  let last = 0;
  for (const i of list.map(w => dictionary.indexOf(w)).filter(i => i >= 0).sort((a, b) => a - b)) {
    text += encodeIndex(i - last);
    last = i;
  }
  text += ' ' + list.filter(w => !dictionary.includes(w)).sort().join(' ');
  const decoded = decodeRule(text, alphabet, bases, markers, dictionary);
  assert.deepEqual(decoded.slice(0, 2), [base, marker]);
  assert.deepEqual(new Set(decoded[2].split(' ')), new Set(words.split(' ')), words);
  return text;
}
export const lexicons = table('lexicons', encodeRule, decodeRule, [bases, markers, dictionary]);

// Encoded branches keep the original matching order. Each selector is
// a field/value pair. Expand only once a grammar actually needs painting.
const roles = [], fields = [], values = [];
for (const factory of Object.values(paintRules)) {
  for (const [role, branches] of Object.entries(factory())) {
    roles.push(role);
    for (const [paint, ...selectors] of branches) {
      roles.push(paint);
      for (const item of selectors) for (const [key, value] of Object.entries(item)) {
        fields.push(key);
        values.push(value);
      }
    }
  }
}
const palette = [popular(roles), popular(fields), popular(values)];
function decodeColors(text, abc, roles, fields, values) {
  return () => Object.fromEntries(text.split(';').map(group => [roles[abc.indexOf(group[0])],
    group.slice(1).split(':').map(branch => [roles[abc.indexOf(branch[0])], ...branch.slice(1).split(' ').map(row => {
      const item = {};
      for (let i = 0; i < row.length;) {
        const key = fields[abc.indexOf(row[i++])];
        const digit = abc.indexOf(row[i++]);
        item[key] = values[digit < 80 ? digit : (digit - 79) * 80 + abc.indexOf(row[i++])];
      }
      return item;
    })])]));
}
function encodeColors(id) {
  if (!paintRules[id]) return;
  const groups = paintRules[id]();
  const role = k => alphabet[palette[0].indexOf(k)];
  const text = Object.entries(groups).map(([k, branches]) => role(k) + branches.map(([paint, ...selectors]) =>
    role(paint) + selectors.map(item => Object.entries(item).map(([field, value]) => {
      const i = palette[2].indexOf(value);
      return alphabet[palette[1].indexOf(field)] + encodeIndex(i);
    }).join('')).join(' ')).join(':')).join(';');
  assert.deepEqual(decodeColors(text, alphabet, ...palette)(), groups, id);
  return text;
}
export const colors = table('colors', encodeColors, decodeColors, palette);
