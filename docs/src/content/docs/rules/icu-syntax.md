---
title: icu-syntax
description: Texts are valid ICU messages.
---

Every text in every locale is a valid ICU message: braces and tags are closed, types are known, and plurals and selects have an `other` case.

|             |             |
| ----------- | ----------- |
| **Checks**  | All locales |
| **Fixable** | No          |

## Why

Your i18n library parses messages at runtime. An unclosed brace or a missing `other` case doesn't fail your build. It throws or shows a broken text, often only in one locale nobody on the team reads. This rule parses every message ahead of time and tells you exactly where it breaks.

## Examples

```ts title="intlint.config.mts"
'icu-syntax': true,
```

### Incorrect

```json title="messages/de.json"
{
  "greeting": "Hallo {name",
  "items": "{count, plural, one {# Eintrag}}",
  "rank": "{place, selectordinal, first {#.} other {#.}}",
  "intro": "<bold>Willkommen</b>"
}
```

```txt
greeting  error  Invalid ICU: unclosed placeholder {name} at column 7                  icu-syntax
items     error  Invalid ICU: missing "other" case in {count} at column 1              icu-syntax
rank      error  Invalid ICU: unknown plural category "first" in {place} at column 24  icu-syntax
intro     error  Invalid ICU: closing tag </b> does not match <bold> at column 17      icu-syntax
```

### Correct

```json title="messages/de.json"
{
  "greeting": "Hallo {name}",
  "items": "{count, plural, one {# Eintrag} other {# Einträge}}",
  "rank": "{place, selectordinal, other {#.}}",
  "intro": "<bold>Willkommen</bold>"
}
```

## What is checked

| Problem                     | Example                               |
| --------------------------- | ------------------------------------- |
| Unclosed or empty braces    | `Hello {name`, `{}`                   |
| Invalid placeholder names   | `{first name}`                        |
| Unknown types               | `{price, money}`                      |
| Missing style after comma   | `{price, number,}`                    |
| Missing `other` case        | `{count, plural, one {# item}}`       |
| Unknown plural categories   | `{count, plural, ones {…} other {…}}` |
| Duplicate cases             | `{g, select, a {…} a {…} other {…}}`  |
| Invalid `offset`            | `{n, plural, offset:x other {…}}`     |
| Unclosed or mismatched tags | `<bold>Hi`, `<bold>Hi</b>`, `Hi</b>`  |

Plural and selectordinal cases must be one of the [CLDR categories](https://cldr.unicode.org/index/cldr-spec/plural-rules) `zero`, `one`, `two`, `few`, `many`, `other`, or an exact match like `=0`.

## Syntax details

intlint follows the ICU syntax of the [formatjs](https://formatjs.github.io/docs/core-concepts/icu-syntax) parser that next-intl and react-intl use:

- **Quoting:** an apostrophe before `{`, `}`, `<`, `>` (and `#` inside a plural) starts quoted text up to the next apostrophe: `'{name}'` is the text `{name}`. `''` is one apostrophe. Any other apostrophe, as in `Don't`, is text.
- **Tags:** `<` followed by a letter starts a tag. `a < b` is text. Self-closing tags like `<br/>` or `<br />` are text. Whitespace after a tag name is allowed: `<bold >…</bold >`.
- **`#`:** stands for the number only directly inside a plural case.
- **Styles** of `number`, `date` and `time` like `percent` or `::currency/EUR` are not validated.

## Options

None. Enable the rule with `true`.

## Related

- [`icu-args`](/intlint/rules/icu-args/) compares the placeholders of valid messages between locales. Invalid messages are skipped there and only reported by this rule.
