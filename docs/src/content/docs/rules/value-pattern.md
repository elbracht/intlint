---
title: value-pattern
description: Texts match a regular expression.
---

In all locales, texts of keys that match a pattern match a regular expression.

|             |             |
| ----------- | ----------- |
| **Checks**  | All locales |
| **Fixable** | No          |

## Why

Some texts follow a format that is easy to forget in one place or one language: every page title ends with the product name, every shortcut looks like `Ctrl+K`, every email subject starts with a tag. This rule turns such a convention into a check that covers every locale.

## Examples

```ts title="intlint.config.mts"
'value-pattern': [
  { keys: 'app.*.metadata.title', pattern: / - Acme$/ },
],
```

### ❌ Incorrect

```json title="messages/de.json"
{
  "app": {
    "home": { "metadata": { "title": "Startseite" } }
  }
}
```

```txt
app.home.metadata.title  error  Must match / - Acme$/  value-pattern
```

### ✅ Correct

```json title="messages/de.json"
{
  "app": {
    "home": { "metadata": { "title": "Startseite - Acme" } }
  }
}
```

## Options

An array of entries. A text is checked against every entry its key matches.

| Property  | Type                 | Required | Description                                                            |
| --------- | -------------------- | -------- | ---------------------------------------------------------------------- |
| `keys`    | `string \| string[]` | yes      | [Patterns](/intlint/configuration/#key-patterns) of the keys to check. |
| `pattern` | `RegExp`             | yes      | Regular expression the texts must match.                               |

Empty texts are skipped. [`value-empty`](/intlint/rules/value-empty/) and [`locale-untranslated`](/intlint/rules/locale-untranslated/) report them.

:::caution
Avoid the `g` and `y` flags. A regular expression with these flags remembers its position between texts, so the same text can match once and fail the next time.
:::
