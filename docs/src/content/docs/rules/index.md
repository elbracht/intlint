---
title: Rules
description: All rules of intlint at a glance.
---

No rule is on by default. Enable a rule by adding it to `rules` in your [config](/configuration/), with `true` or its options.

## Keys

Rules for the names and the order of your keys. They check the source locale, the other locales follow it through [`locale-sync`](/rules/locale-sync/).

| Rule                                 | Description                                           |
| ------------------------------------ | ----------------------------------------------------- |
| [`key-order`](/rules/key-order/)     | Keys are sorted by groups and names                   |
| [`key-allowed`](/rules/key-allowed/) | Keys at a position only use allowed names             |
| [`key-path`](/rules/key-path/)       | Keys are named after a folder or file of your project |
| [`key-suffix`](/rules/key-suffix/)   | Objects end with a type suffix, texts don't           |

## Values

| Rule                                     | Description                               |
| ---------------------------------------- | ----------------------------------------- |
| [`value-type`](/rules/value-type/)       | Values at a position are texts or objects |
| [`value-empty`](/rules/value-empty/)     | Texts are not empty                       |
| [`value-pattern`](/rules/value-pattern/) | Texts match a regular expression          |

## ICU

| Rule                               | Description                                                    |
| ---------------------------------- | -------------------------------------------------------------- |
| [`icu-syntax`](/rules/icu-syntax/) | Texts are valid ICU messages                                   |
| [`icu-args`](/rules/icu-args/)     | Other locales use the same placeholders, tags and select cases |

## Locales

| Rule                                                 | Description                                                     |
| ---------------------------------------------------- | --------------------------------------------------------------- |
| [`locale-sync`](/rules/locale-sync/)                 | Other locales have the keys and the format of the source locale |
| [`locale-untranslated`](/rules/locale-untranslated/) | Other locales translate every text                              |

## Recommended start

These rules need no options and fit every project:

```ts title="intlint.config.mts"
rules: {
  'icu-syntax': true,
  'icu-args': true,
  'locale-sync': true,
  'locale-untranslated': true,
  'value-empty': {},
}
```
