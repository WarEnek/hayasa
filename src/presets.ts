import { languages } from '../lib/lang.js';
import { createResolver } from './resolver.js';
import { extensions } from './rules.js';

export const preset = createResolver(extensions, languages);
