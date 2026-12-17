---
title: Getting started
description: Install intlint, create a config and run it.
---

## Requirements

- Node.js **22.18** or later. intlint loads TypeScript configs with Node's built-in type stripping, no extra tooling needed.
- One JSON file per locale in a single directory, e.g. `messages/en.json` and `messages/de.json`.

## 1. Install

```sh
npm install --save-dev intlint
```

## 2. Create a config

Create `intlint.config.mts` next to your `package.json`:

```ts title="intlint.config.mts"
import { defineConfig } from 'intlint';

export default defineConfig({
  messages: 'messages',
  sourceLocale: 'en',
  rules: {
    'icu-syntax': true,
    'icu-args': true,
    'locale-sync': true,
    'locale-untranslated': true,
  },
});
```

These four rules need no options and are a good start for any project. They make sure every message is valid ICU, every locale uses the same placeholders, and no locale is missing keys or translations.

- `messages` is the directory of your messages files, relative to the config file.
- `sourceLocale` is the locale all others are compared with. Its file must exist (`messages/en.json`).

All options are described in [Configuration](/intlint/configuration/).

## 3. Add scripts

```json title="package.json"
{
  "scripts": {
    "i18n": "intlint",
    "i18n:fix": "intlint --fix"
  }
}
```

## 4. Run it

```sh
npm run i18n
```

intlint prints every problem grouped by file and exits with code `1` if it found any. Run `npm run i18n:fix` to fix what can be fixed automatically, for example missing keys in other locales. The remaining problems are printed afterwards.

:::tip
After `locale-sync` has added a missing key, it is empty. `locale-untranslated` then reports it until someone translates it, so nothing slips through.
:::

## Next steps

- Add the [key rules](/intlint/rules/) to enforce your naming conventions.
- Run intlint in CI with [GitHub Actions](/intlint/guides/github-actions/).
- Using next-intl? See the [next-intl guide](/intlint/guides/next-intl/).
