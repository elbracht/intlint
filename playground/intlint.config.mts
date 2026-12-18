// Imports the source directly, so the playground works without a build.
// Projects import from 'intlint' instead.
import { defineConfig } from '../src/index.ts';

const ROOT_KEYS = ['common', 'app', 'components'];
const FIXED_KEYS = ['metadata', 'title', 'label', 'description', 'errors'];
const SUFFIXES = ['Button', 'Dialog', 'Section'];

/** Keys below level 2 that end with a type suffix, e.g. `app.home.saveButton`. */
const SUFFIX_KEYS = SUFFIXES.map((suffix) => `*.*.**.*${suffix}`);

export default defineConfig({
  messages: 'messages',
  sourceLocale: 'en',
  rules: {
    'key-order': [
      { keys: '*', names: ROOT_KEYS },
      { keys: '*.**', names: FIXED_KEYS },
      {},
      ...SUFFIX_KEYS.map((keys) => ({ keys, type: 'object' as const })),
      { keys: '**.errors.fallback' },
    ],
    'key-allowed': [{ keys: '*', names: ROOT_KEYS }],
    'key-path': [{ keys: 'components.*', path: 'components/*/' }],
    'value-type': [
      { keys: 'common.*', type: 'text' },
      { keys: 'app.*', type: 'object' },
      { keys: SUFFIX_KEYS, type: 'object' },
    ],
    'value-empty': { ignore: ['**.imageAlt'] },
    'value-pattern': [
      { keys: 'app.*.metadata.title', pattern: / - Playground$/ },
    ],
    'icu-syntax': true,
    'icu-args': true,
    'locale-sync': true,
    'locale-untranslated': true,
  },
});
