// Imports the source directly, so the playground works without a build.
// Projects import from 'intlint' instead.
import { defineConfig } from '../src/index.ts';

const ROOT_KEYS = ['common', 'app', 'components'];
const FIXED_KEYS = ['metadata', 'title', 'label', 'description', 'errors'];
const SUFFIXES = ['Button', 'Dialog', 'Section'];

export default defineConfig({
  messages: 'messages',
  sourceLocale: 'en',
  rules: {
    'key-order': [
      { keys: '*', names: ROOT_KEYS },
      { keys: '*.**', names: FIXED_KEYS },
      {},
      ...SUFFIXES.map((suffix) => ({ type: 'object' as const, suffix })),
      { keys: '**.errors.fallback' },
    ],
    'key-allowed': { '*': ROOT_KEYS },
    'key-path': { 'components.*': { path: 'components/*/' } },
    'key-suffix': {
      keys: '*.*.**',
      suffixes: SUFFIXES,
      ignore: FIXED_KEYS.map((key) => `**.${key}`),
      childKeys: FIXED_KEYS.map((key) => `**.${key}`),
    },
    'value-type': [
      { keys: 'common.*', type: 'text' },
      { keys: 'app.*', type: 'object' },
    ],
    'value-empty': { allow: ['**.imageAlt'] },
    'value-pattern': [
      { keys: 'app.*.metadata.title', pattern: / - Playground$/ },
    ],
    'icu-syntax': true,
    'icu-args': true,
    'locale-sync': true,
    'locale-untranslated': true,
  },
});
