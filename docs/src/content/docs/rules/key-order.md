---
title: key-order
description: Keys are sorted by groups and names.
---

Keys in the source locale are sorted by groups you define. Inside a group, keys follow a fixed list of names or the natural order (`step2` before `step10`).

|             |                                                                                                           |
| ----------- | --------------------------------------------------------------------------------------------------------- |
| **Checks**  | Source locale                                                                                             |
| **Fixable** | Yes, sorts the source locale. [`locale-sync`](/rules/locale-sync/) copies the order to the other locales. |

## Why

Sorted keys are easy to find and produce small diffs. Alphabetical order alone often isn't what you want, though: a `title` belongs above the texts it introduces, and an `errors.fallback` belongs after all specific errors. Groups let you describe that order once and let `--fix` keep it.

## Examples

```ts title="intlint.config.mts"
'key-order': [
  { keys: '*', names: ['common', 'app'] }, // 1. first level: common, then app
  { names: ['title', 'description'] },     // 2. these names first, in this order
  {},                                      // 3. all other keys, in natural order
  { type: 'object' },                      // 4. objects after texts
  { keys: '**.errors.fallback' },          // 5. the fallback error last
],
```

### Incorrect

```json title="messages/en.json"
{
  "app": {
    "errors": {
      "fallback": "Something went wrong",
      "notFound": "Page not found"
    },
    "intro": "Welcome!",
    "title": "Home"
  },
  "common": { "cancel": "Cancel" }
}
```

```txt
app.errors.notFound  error  Should come before "fallback"  key-order
app.title            error  Should come before "errors"    key-order
common               error  Should come before "app"       key-order
```

Only the first misplaced key of each object is reported. Once it is fixed, the next one shows up, or run `--fix` to sort everything at once.

### Correct

```json title="messages/en.json"
{
  "common": { "cancel": "Cancel" },
  "app": {
    "title": "Home",
    "intro": "Welcome!",
    "errors": {
      "notFound": "Page not found",
      "fallback": "Something went wrong"
    }
  }
}
```

## Options

An array of groups. Each key belongs to the **first group whose conditions it meets**. All given conditions must be met at once.

| Property | Type                 | Condition                                                              |
| -------- | -------------------- | ---------------------------------------------------------------------- |
| `keys`   | `string \| string[]` | The key matches one of these [patterns](/configuration/#key-patterns). |
| `names`  | `string[]`           | The key name is in the list.                                           |
| `type`   | `'text' \| 'object'` | The value is a text or an object.                                      |

### The rest group

A group without conditions, `{}`, collects all keys that belong to no other group. Only one rest group is allowed.

## Sorting

The keys of each object are sorted in this order:

1. **Numeric keys first.** Keys that are whole numbers, like `1`, `2` or `404`, come first in ascending order, and groups don't apply to them.
2. **Then by group.** Groups come in the order of the array. Keys of no group go where the rest group is, or to the end without one.
3. **Inside a group, by name.** A group with `names` follows the order of the list. All other keys are sorted in natural order: alphabetically, but with digits compared as numbers, so `step2` comes before `step10`. Keys like `01` or `1.5` are not whole numbers and are sorted this way too.

## Related

- [`locale-sync`](/rules/locale-sync/) reports and fixes other locales whose order differs from the source locale.
