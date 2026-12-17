---
title: next-intl
description: A complete intlint config for a next-intl project.
---

[next-intl](https://next-intl.dev) reads one JSON file per locale with nested namespaces and ICU messages, which is exactly what intlint lints. Rich text tags for `t.rich()` like `<bold>…</bold>` are checked by [`icu-syntax`](/intlint/rules/icu-syntax/) and [`icu-args`](/intlint/rules/icu-args/).

## Example

This config enforces a structure like this:

```json title="src/messages/en.json"
{
  "common": {
    "cancel": "Cancel"
  },
  "app": {
    "settings": {
      "metadata": { "title": "Settings - Acme" },
      "title": "Settings",
      "deleteSection": {
        "title": "Delete account",
        "submitButton": { "label": "Delete" }
      }
    }
  },
  "components": {
    "Header": { "title": "Acme" }
  }
}
```

- `common` holds shared words, `app.<page>` holds the texts of one page, `components.<Name>` the texts of one component in `src/components/<Name>/`.
- Keys with a fixed meaning (`title`, `label`, …) come first, UI parts with a type suffix (`deleteSection`, `submitButton`) come last.
- Every page title ends with ` - Acme`.

```ts title="intlint.config.mts"
import { defineConfig } from 'intlint';

/** First-level keys, in this order. */
const ROOT_KEYS = ['common', 'app', 'components'];

/** Keys with a fixed meaning, in this order. */
const FIXED_KEYS = ['metadata', 'title', 'label', 'description', 'errors'];

/** Fixed keys that hold other texts. */
const GROUP_KEYS = ['metadata', 'errors'];

/** Suffixes of UI parts, in this order. */
const SUFFIXES = ['Field', 'Button', 'Dialog', 'Section'];

export default defineConfig({
  messages: 'src/messages',
  sourceLocale: 'en',
  rules: {
    'key-order': [
      { keys: '*', names: ROOT_KEYS },
      { keys: '*.**', names: FIXED_KEYS },
      {}, // everything else, alphabetically
      ...SUFFIXES.map((suffix) => ({ type: 'object' as const, suffix })),
      { keys: '**.errors.fallback' },
    ],
    'key-allowed': { '*': ROOT_KEYS },
    'key-path': {
      'components.*': { path: 'src/components/*/' },
    },
    'key-suffix': {
      keys: '*.*.**',
      suffixes: SUFFIXES,
      ignore: FIXED_KEYS.map((key) => `**.${key}`),
      childKeys: FIXED_KEYS.map((key) => `**.${key}`),
    },
    'value-type': [
      { keys: 'common.*', type: 'text' },
      { keys: 'app.*', type: 'object' },
      { keys: GROUP_KEYS.map((key) => `**.${key}`), type: 'object' },
    ],
    'value-empty': {},
    'value-pattern': [{ keys: 'app.*.metadata.title', pattern: / - Acme$/ }],
    'icu-syntax': true,
    'icu-args': true,
    'locale-sync': true,
    'locale-untranslated': true,
  },
});
```

## Things to know

- **Self-closing tags are text.** next-intl's parser treats `<br/>` as literal text, not as a tag. intlint does the same, so `icu-args` doesn't compare them.
- **Apostrophes escape.** `'{name}'` is the literal text `{name}`, and `''` is one apostrophe. A single apostrophe in normal text, like in `Don't`, stays as it is.
- **Type-safe messages.** If you type your messages from `en.json` (`declare module 'next-intl'`), [`locale-sync`](/intlint/rules/locale-sync/) makes sure the other locales have the same shape.
