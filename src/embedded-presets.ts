import * as css from '../lib/lang/css.js';
import * as html from '../lib/lang/html.js';
import * as javascript from '../lib/lang/javascript.js';
import * as kotlin from '../lib/lang/kotlin.js';
import * as php from '../lib/lang/php.js';
import * as python from '../lib/lang/python.js';
import * as ruby from '../lib/lang/ruby.js';
import * as typescript from '../lib/lang/typescript.js';
import { createResolver } from './resolver.js';

// Shared by embedded regions, templates, HTML and Astro front matter.
export const embedded = [
  { id: 'css', config: css },
  { id: 'html', config: html },
  { id: 'javascript', config: javascript },
  { id: 'kotlin', config: kotlin },
  { id: 'php', config: php },
  { id: 'python', config: python },
  { id: 'ruby', config: ruby },
  { id: 'typescript', config: typescript },
];
export const nativePreset = createResolver({}, embedded);
