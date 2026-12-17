---
title: key-order
description: Keys are sorted by groups and names.
---

Keys in the source locale are sorted by groups you define. Inside a group, keys follow a fixed list of names or the natural order (`step2` before `step10`).

|             |                                                                                                                   |
| ----------- | ----------------------------------------------------------------------------------------------------------------- |
| **Checks**  | Source locale                                                                                                     |
| **Fixable** | Yes, sorts the source locale. [`locale-sync`](/intlint/rules/locale-sync/) copies the order to the other locales. |

## Why

Sorted keys are easy to find and produce small diffs. Alphabetical order alone often isn't what you want, though: a `title` belongs above the texts it introduces, and an `errors.fallback` belongs after all specific errors. Groups let you describe that order once and let `--fix` keep it.

## Examples

```ts title="intlint.config.mts"
'key-order': [
  { keys: '*', names: ['common', 'app'] },  // 1. first level: common, then app
  { names: ['title', 'description'] },       // 2. fixed keys, in this order
  {},                                        // 3. all other keys, in natural order
  { type: 'object', suffix: 'Button' },      // 4. objects ending in Button
],
```

### Incorrect

```json title="messages/en.json"
{
  "app": {
    "saveButton": { "label": "Save" },
    "intro": "Welcome!",
    "title": "Home"
  },
  "common": { "cancel": "Cancel" }
}
```

```txt
app.title  error  Should come before "saveButton"  key-order
common     error  Should come before "app"         key-order
```

Only the first misplaced key of each object is reported. Once it is fixed, the next one shows up, or run `--fix` to sort everything at once.

### Correct

```json title="messages/en.json"
{
  "common": { "cancel": "Cancel" },
  "app": {
    "title": "Home",
    "intro": "Welcome!",
    "saveButton": { "label": "Save" }
  }
}
```

## Options

The option is an array of groups. Each key belongs to the **first group whose conditions it meets**. Groups are sorted in the order of the array.

| Group property | Type                 | Condition                                                                                  |
| -------------- | -------------------- | ------------------------------------------------------------------------------------------ |
| `keys`         | `string \| string[]` | The key matches one of these [patterns](/intlint/configuration/#key-patterns).             |
| `names`        | `string[]`           | The key name is in the list. Keys of this group are sorted in the order of the list.       |
| `type`         | `'text' \| 'object'` | The value is a text or an object.                                                          |
| `suffix`       | `string`             | The key name ends with this suffix and is longer than it (`saveButton`, but not `Button`). |

All given conditions must be met at once. Keys without `names` are sorted in natural order inside their group: alphabetically, but with digits compared as numbers, so `step2` comes before `step10`.

### The rest group

A group without conditions, `{}`, collects all keys that belong to no other group. Its position decides where these keys go. Without a rest group, they go to the end. Only one rest group is allowed.

### Numeric keys

Keys that are whole numbers, like `1`, `2` or `404`, always come first in ascending order: `1`, `2`, `10`. Groups don't apply to them. JavaScript stores these keys in this order in every object, so no other order can be written to a JSON file. Keys like `01` or `1.5` are not whole numbers and are sorted like any other key.

## Related

- [`locale-sync`](/intlint/rules/locale-sync/) reports and fixes other locales whose order differs from the source locale.
