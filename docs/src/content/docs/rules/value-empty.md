---
title: value-empty
description: Texts in the source locale are not empty.
---

Texts in the source locale are not empty or whitespace only, except for keys you allow.

|             |               |
| ----------- | ------------- |
| **Checks**  | Source locale |
| **Fixable** | No            |

## Why

An empty text in the source locale is almost always a placeholder someone forgot to fill. Your UI shows nothing, and translators have nothing to translate. A few texts can be empty on purpose, for example the alt text of a decorative image. Those you allow explicitly.

## Examples

```ts title="intlint.config.mts"
'value-empty': { allow: ['**.imageAlt'] },
```

### Incorrect

```json title="messages/en.json"
{
  "app": {
    "title": "Home",
    "description": " "
  }
}
```

```txt
app.description  error  Empty text  value-empty
```

### Correct

```json title="messages/en.json"
{
  "app": {
    "title": "Home",
    "description": "Your books at a glance",
    "imageAlt": ""
  }
}
```

## Options

| Option  | Type                 | Description                                                                 |
| ------- | -------------------- | --------------------------------------------------------------------------- |
| `allow` | `string \| string[]` | [Patterns](/intlint/configuration/#key-patterns) of keys that may be empty. |

Enable the rule without exceptions with an empty object: `'value-empty': {}`.

## Related

- [`locale-untranslated`](/intlint/rules/locale-untranslated/) reports empty texts in the other locales. Keys that are empty in the source locale may stay empty there too.
