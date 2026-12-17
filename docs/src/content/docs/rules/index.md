---
title: Rules
description: All rules of intlint at a glance.
---

No rule is on by default. Enable a rule by adding it to `rules` in your [config](/intlint/configuration/), with `true` or its options.

**Checks** says which locales a rule looks at: only the source locale, or all locales. **Fixable** rules are fixed by `intlint --fix`.

## Keys

Rules for the names and the order of your keys. They check the source locale, the other locales follow it through [`locale-sync`](/intlint/rules/locale-sync/).

| Rule                                         | Description                                           | Checks | Fixable |
| -------------------------------------------- | ----------------------------------------------------- | ------ | ------- |
| [`key-order`](/intlint/rules/key-order/)     | Keys are sorted by groups and names                   | source | ✅      |
| [`key-allowed`](/intlint/rules/key-allowed/) | Keys at a position only use allowed names             | source |         |
| [`key-path`](/intlint/rules/key-path/)       | Keys are named after a folder or file of your project | source |         |
| [`key-suffix`](/intlint/rules/key-suffix/)   | Objects end with a type suffix, texts don't           | source |         |

## Values

| Rule                                             | Description                               | Checks | Fixable |
| ------------------------------------------------ | ----------------------------------------- | ------ | ------- |
| [`value-type`](/intlint/rules/value-type/)       | Values at a position are texts or objects | source |         |
| [`value-empty`](/intlint/rules/value-empty/)     | Texts are not empty                       | source |         |
| [`value-pattern`](/intlint/rules/value-pattern/) | Texts match a regular expression          | all    |         |

## ICU

| Rule                                       | Description                                                    | Checks | Fixable |
| ------------------------------------------ | -------------------------------------------------------------- | ------ | ------- |
| [`icu-syntax`](/intlint/rules/icu-syntax/) | Texts are valid ICU messages                                   | all    |         |
| [`icu-args`](/intlint/rules/icu-args/)     | Other locales use the same placeholders, tags and select cases | all    |         |

## Locales

| Rule                                                         | Description                                      | Checks | Fixable |
| ------------------------------------------------------------ | ------------------------------------------------ | ------ | ------- |
| [`locale-sync`](/intlint/rules/locale-sync/)                 | Other locales have the keys of the source locale | all    | ✅      |
| [`locale-untranslated`](/intlint/rules/locale-untranslated/) | Other locales translate every text               | all    |         |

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
