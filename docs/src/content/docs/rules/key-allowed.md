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
'key-allowed': {
  '*': ['common', 'app', 'components'],
  'app.*.metadata.*': ['title', 'description'],
},
```

### ❌ Incorrect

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

### ✅ Correct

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

An object that maps a [key pattern](/intlint/configuration/#key-patterns) to the allowed names.

| Key       | Value      | Description                                    |
| --------- | ---------- | ---------------------------------------------- |
| a pattern | `string[]` | Names that keys matching the pattern may have. |

Keys that match no pattern are not checked.

## Related

- [`key-path`](/intlint/rules/key-path/) takes the allowed names from your file system instead of a list.
