---
title: key-suffix
description: Objects end with a type suffix, texts don't.
---

Objects that describe a UI part end with a type suffix like `Button` or `Dialog`. Texts never do.

|             |               |
| ----------- | ------------- |
| **Checks**  | Source locale |
| **Fixable** | No            |

## Why

A suffix tells what a group of texts belongs to: `deleteDialog.title` is the title of a dialog, `deleteButton.label` the label of a button. Without a rule, the same project ends up with `delete`, `deleteModal` and `deletion`. And a text called `saveButton` hides whether it is the label, the tooltip or the confirmation.

## Examples

```ts title="intlint.config.mts"
'key-suffix': {
  keys: 'app.**',
  suffixes: ['Button', 'Dialog'],
  ignore: ['**.title', '**.label'],
  childKeys: ['**.title', '**.label'],
},
```

### ❌ Incorrect

```json title="messages/en.json"
{
  "app": {
    "saveButton": "Save",
    "delete": {
      "title": "Delete book?"
    }
  }
}
```

```txt
app.saveButton  error  Text must not end with the type suffix Button    key-suffix
app.delete      error  Object needs a type suffix, it contains "title"  key-suffix
```

### ✅ Correct

```json title="messages/en.json"
{
  "app": {
    "saveButton": { "label": "Save" },
    "deleteDialog": {
      "title": "Delete book?"
    },
    "intro": "Welcome!"
  }
}
```

## Options

| Option      | Type                 | Required | Description                                                                                                                         |
| ----------- | -------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `keys`      | `string \| string[]` | yes      | [Patterns](/intlint/configuration/#key-patterns) of the keys to check.                                                              |
| `suffixes`  | `string[]`           | yes      | Allowed type suffixes. A name only counts as suffixed if it is longer than the suffix.                                              |
| `ignore`    | `string \| string[]` |          | Patterns of keys to skip, e.g. keys with a fixed meaning like `title`.                                                              |
| `childKeys` | `string \| string[]` |          | Objects only need a suffix if one of their direct children matches these patterns. Without this option, **every** object needs one. |

`childKeys` is useful when objects are also used as plain namespaces: `app.settings` groups the texts of a page and doesn't need a suffix, but an object with a `title` or `label` is a UI part and does.

## Related

- [`key-order`](/intlint/rules/key-order/) can sort suffixed objects into their own groups with `{ type: 'object', suffix: 'Button' }`.
