---
title: locale-sync
description: Other locales have exactly the keys and the format of the source locale.
---

Every other locale has exactly the keys of the source locale, with the same shape (text or object), in the same order and in the same format. The files only differ in their texts.

|             |                                                         |
| ----------- | ------------------------------------------------------- |
| **Checks**  | Other locales, compared with the source locale          |
| **Fixable** | Yes, rebuilds every other locale from the source locale |

## Why

The source locale is the contract with your code. A key missing in another locale falls back or shows the key name. A key that only exists in another locale is dead weight nobody will ever see. When files share the same order, a diff between them, or a review of a translation, is easy to read.

## Examples

```ts title="intlint.config.mts"
'locale-sync': true,
```

```json title="messages/en.json"
{
  "title": "Settings",
  "profile": { "name": "Name", "email": "Email" }
}
```

### Incorrect

```json title="messages/de.json"
{
  "profile": { "email": "E-Mail" },
  "title": "Einstellungen",
  "extra": "Nur auf Deutsch"
}
```

```txt
title         error  Should come before "profile" like in en  locale-sync
profile.name  error  Missing key                              locale-sync
extra         error  Not defined in en                        locale-sync
```

Other messages are `Must be a text like in en` and `Must be an object like in en`, when the shape differs.

### Correct

```json title="messages/de.json"
{
  "title": "Einstellungen",
  "profile": { "name": "Name", "email": "E-Mail" }
}
```

## Format

The source locale decides the format, the other locales follow it:

- **indentation**: tabs or any number of spaces, taken from the first indented line,
- **line endings**: `\n` or `\r\n`,
- **final newline**: whether the file ends with a line break.

```txt
(root)  error  Not formatted like en, first difference in line 2  locale-sync
```

The line points to the first place where the file differs from the format of the source locale. Missing or unknown keys are reported on their own and don't count as a format difference.

## Fix

`--fix` rebuilds every other locale from the source locale:

- existing texts are kept,
- missing texts are added as empty strings `""`,
- keys that are not in the source locale are removed,
- keys are sorted like in the source locale,
- the file is written in the format of the source locale.

The source locale itself is never changed by this rule.

The added empty strings are reported by [`locale-untranslated`](/intlint/rules/locale-untranslated/) until they are translated.

:::caution
Removing unknown keys also removes their translations. If a key was renamed in the source locale, rename it in the other locales before you run `--fix`.
:::

## Options

None. Enable the rule with `true`.
