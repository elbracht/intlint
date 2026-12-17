---
title: value-type
description: Values at a position are texts or objects.
---

Keys that match a pattern have a text or an object as value.

|             |               |
| ----------- | ------------- |
| **Checks**  | Source locale |
| **Fixable** | No            |

## Why

Some keys only make sense as one type: `common.cancel` is a shared word and should never grow children, while `app.settings` is the namespace of a page and should never be a single text. Code reading a text where an object is expected breaks at runtime. This rule catches it in the file.

## Examples

```ts title="intlint.config.mts"
'value-type': [
  { keys: 'common.*', type: 'text' },
  { keys: 'app.*', type: 'object' },
  { keys: '**.errors', type: 'object' },
],
```

### ❌ Incorrect

```json title="messages/en.json"
{
  "common": {
    "close": { "label": "Close" }
  },
  "app": {
    "settings": "Settings"
  }
}
```

```txt
common.close  error  Must be a text     value-type
app.settings  error  Must be an object  value-type
```

### ✅ Correct

```json title="messages/en.json"
{
  "common": {
    "close": "Close"
  },
  "app": {
    "settings": { "title": "Settings" }
  }
}
```

## Options

An array of entries. A key is checked against every entry it matches.

| Property | Type                 | Required | Description                                                            |
| -------- | -------------------- | -------- | ---------------------------------------------------------------------- |
| `keys`   | `string \| string[]` | yes      | [Patterns](/intlint/configuration/#key-patterns) of the keys to check. |
| `type`   | `'text' \| 'object'` | yes      | Required type of the value.                                            |
| `ignore` | `string \| string[]` |          | Patterns of keys to skip.                                              |

## Related

- [`locale-sync`](/intlint/rules/locale-sync/) makes sure the other locales use the same types as the source locale.
