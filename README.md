# intlint

Zero-dependency linter for ICU message files. It checks the structure of your keys, the values, the ICU syntax and keeps all locales in sync with the source locale.

```
messages/de.json
  app.home.title   error  Missing placeholder {name}                    icu-args
  app.home.items   error  Invalid ICU: missing "other" case in {count}  icu-syntax
  app.home.extra   error  Not defined in en                             locale-sync

✖ 3 problems (3 errors)
  1 error potentially fixable with the `--fix` option.
```

## Install

```sh
npm install --save-dev intlint
```

Requires Node.js 22.18 or later.

## Usage

Create `intlint.config.mts` in your project root:

```ts
import { defineConfig } from 'intlint';

export default defineConfig({
  messages: 'messages', // one <locale>.json per locale
  sourceLocale: 'en',
  rules: {
    'icu-syntax': true,
    'icu-args': true,
    'locale-sync': true,
    'locale-untranslated': true,
  },
});
```

Then run:

```sh
npx intlint        # report problems
npx intlint --fix  # fix what can be fixed, then report the rest
```

## Documentation

All rules, options and guides: **https://elbracht.github.io/intlint/**

## License

[MIT](./LICENSE)
