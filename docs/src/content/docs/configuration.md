---
title: Configuration
description: The config file, its options and the key pattern syntax.
---

## Config file

intlint looks for the first of these files in the current directory:

- `intlint.config.mts`
- `intlint.config.ts`
- `intlint.config.js`
- `intlint.config.mjs`

:::note[Why `.mts`?]
The config uses `import` and `export default`. Node always loads `.mts` files as ES modules. A `.ts` or `.js` config only works if your `package.json` has `"type": "module"`, or has no `type` and Node detects the syntax.
:::

Use `--config <path>` to load a config from somewhere else. All paths in the config are **relative to the config file**, not to the directory you run intlint in.

The config is the default export. `defineConfig` adds types and autocompletion for every rule and its options:

```ts title="intlint.config.mts"
import { defineConfig } from 'intlint';

export default defineConfig({
  messages: 'src/messages',
  sourceLocale: 'en',
  rules: {
    'key-allowed': { '*': ['common', 'app'] },
    'icu-syntax': true,
  },
});
```

Because the config is code, you can share lists between rules.

## Options

| Option         | Type     | Description                                                                                                   |
| -------------- | -------- | ------------------------------------------------------------------------------------------------------------- |
| `messages`     | `string` | Directory of the messages files. Every `*.json` in it is one locale, named after the file (`de.json` → `de`). |
| `sourceLocale` | `string` | Locale the other locales are compared with. `<messages>/<sourceLocale>.json` must exist.                      |
| `rules`        | `object` | Rules to run, by name. See below.                                                                             |

### `rules`

A rule runs if it is listed with a value other than `false`. Rules without options are enabled with `true`, all others with their options:

```ts
rules: {
  'icu-syntax': true,                    // on
  'value-empty': { allow: ['**.alt'] },  // on, with options
  'locale-untranslated': false,          // off
  // not listed → off
}
```

The options of each rule are described on its page in [Rules](/intlint/rules/).

intlint checks the config when it loads it, because Node doesn't check the types of a config file. Unknown options, unknown rules (with a suggestion for typos) and invalid rule options stop intlint with exit code `2` and a message that names the problem.

## Key patterns

Many rules take patterns to select keys. A key is the dot path to a value, e.g. `app.home.title`. Patterns use a small glob syntax on these paths:

| Pattern | Matches                                                                    |
| ------- | -------------------------------------------------------------------------- |
| `title` | Exactly the key `title` at the first level                                 |
| `*`     | One segment: `app.*` matches `app.home`, but not `app` or `app.home.title` |
| `*Text` | Part of a segment: `**.*Button` matches `app.home.saveButton`              |
| `**`    | Any number of segments, see below                                          |

`**` works like in `.gitignore`:

- **At the start or in the middle**, it matches zero or more segments: `**.title` matches `title` and `app.home.title`, `app.**.title` matches `app.title` and `app.home.title`.
- **At the end**, it matches one or more segments: `app.**` matches everything below `app`, but not `app` itself.

Options that take patterns accept a single pattern or an array of patterns. A key matches if it matches any of them.

```ts
keys: ['common.*', '**.errors'];
```

## Fixes

With `--fix`, the fixes of all enabled rules run before the checks, in this order: [`key-order`](/intlint/rules/key-order/) first, then [`locale-sync`](/intlint/rules/locale-sync/). So the source locale is sorted first, and the other locales are rebuilt in that order.

`--fix` only writes files that a fix changed, all other files stay as they are:

- **The source locale keeps its format.** If `key-order` sorts it, it is written with its own indentation, line endings and final newline.
- **The other locales follow the format of the source locale.** `locale-sync` writes them like the source locale, so all files only differ in their texts.

Texts are written as they are, e.g. `é` instead of an escape like `\u00e9`. intlint writes every object over several lines, so a source locale with objects on one line, like `{ "a": "b" }`, is rewritten over several lines when it is sorted.
