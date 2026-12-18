---
title: Introduction
description: What intlint is and what it checks.
---

intlint is a linter for translation files that contain [ICU messages](https://unicode-org.github.io/icu/userguide/format_parse/messages/). It reads one JSON file per locale, compares every locale with your source locale and reports what is broken, missing or inconsistent.

```txt
messages/en.json
  app.home.greeting  error  Invalid ICU: unclosed placeholder {name} at column 7  icu-syntax
  app.home.delete    error  Object needs a type suffix, it contains "title"       key-suffix

messages/de.json
  app.home.title     error  Missing placeholder {name}                            icu-args
  app.home.extra     error  Not defined in en                                     locale-sync

✖ 4 problems (4 errors)
  1 error potentially fixable with the `--fix` option.

Rule details: https://intlint.dev/rules/<rule>/
```

## What it checks

Rules come in four groups. You enable only the ones you want.

| Group       | Checks                                                                            | Rules                                                                                                                                      |
| ----------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Keys**    | Your naming conventions: order, allowed names, suffixes, matching source files    | [`key-order`](/rules/key-order/), [`key-allowed`](/rules/key-allowed/), [`key-path`](/rules/key-path/), [`key-suffix`](/rules/key-suffix/) |
| **Values**  | Texts vs. objects, empty texts, required patterns                                 | [`value-type`](/rules/value-type/), [`value-empty`](/rules/value-empty/), [`value-pattern`](/rules/value-pattern/)                         |
| **ICU**     | Valid syntax and the same placeholders, tags and cases in every locale            | [`icu-syntax`](/rules/icu-syntax/), [`icu-args`](/rules/icu-args/)                                                                         |
| **Locales** | Every locale has the keys and the format of the source locale and translates them | [`locale-sync`](/rules/locale-sync/), [`locale-untranslated`](/rules/locale-untranslated/)                                                 |

## Which files it reads

intlint works with the format that libraries like [next-intl](https://next-intl.dev) or [use-intl](https://next-intl.dev/docs/environments/core-library) read: one JSON file per locale, named after the locale, with nested objects and ICU messages as texts. Keys must not contain dots, since dots separate the levels of a key path. Flat files with keys like `"app.home.title"` are not supported.

```txt
messages/
  en.json   ← source locale
  de.json
  fr.json
```

```json title="messages/en.json"
{
  "app": {
    "home": {
      "title": "Welcome, {name}",
      "items": "{count, plural, one {# item} other {# items}}"
    }
  }
}
```

## Why another linter?

- **No dependencies.** intlint only uses Node.js built-ins, including its own ICU parser. Installing it adds exactly one package.
- **Your conventions, not ours.** The key rules don't ship opinions. You describe your structure with patterns like `app.*` or `**.errors`, and intlint enforces it.
- **Fixes what is mechanical.** Sorting keys and syncing locales is busywork. `intlint --fix` does it and leaves only the problems that need a human.

Ready? Continue with [Getting started](/getting-started/).
