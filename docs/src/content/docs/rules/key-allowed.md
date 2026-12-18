---
title: key-allowed
description: Keys at a position only use allowed names.
---

Keys that match a pattern may only have one of the allowed names.

|             |               |
| ----------- | ------------- |
| **Checks**  | Source locale |
| **Fixable** | No            |

## Why

The top levels of a messages file are its architecture: namespaces like `common`, `app` or `emails`. A new top-level key is usually a typo or a text in the wrong place. This rule turns these levels into a closed list.

## Examples

```ts title="intlint.config.mts"
'key-allowed': [
  { keys: '*', names: ['common', 'app', 'components'] },
  { keys: 'app.*.metadata.*', names: ['title', 'description'] },
],
```

### Incorrect

```json title="messages/en.json"
{
  "common": { "cancel": "Cancel" },
  "settings": { "title": "Settings" },
  "app": {
    "home": { "metadata": { "titel": "Home" } }
  }
}
```

```txt
settings                 error  Unknown key, allowed are common, app, components  key-allowed
app.home.metadata.titel  error  Unknown key, allowed are title, description       key-allowed
```

### Correct

```json title="messages/en.json"
{
  "common": { "cancel": "Cancel" },
  "app": {
    "settings": { "title": "Settings" },
    "home": { "metadata": { "title": "Home" } }
  }
}
```

## Options

An array of entries. A key is checked against every entry it matches.

| Property | Type                 | Required | Description                                                    |
| -------- | -------------------- | -------- | -------------------------------------------------------------- |
| `keys`   | `string \| string[]` | yes      | [Patterns](/configuration/#key-patterns) of the keys to check. |
| `names`  | `string[]`           | yes      | Names that keys matching `keys` may have.                      |
| `ignore` | `string \| string[]` |          | Patterns of keys to skip.                                      |

Keys that match no entry are not checked.

## Related

- [`key-path`](/rules/key-path/) takes the allowed names from your file system instead of a list.
