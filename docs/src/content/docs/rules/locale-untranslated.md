---
title: locale-untranslated
description: Other locales have a text wherever the source locale has one.
---

Other locales have a text wherever the source locale has one.

|             |                                                |
| ----------- | ---------------------------------------------- |
| **Checks**  | Other locales, compared with the source locale |
| **Fixable** | No                                             |

## Why

An empty translation is worse than a missing one: most libraries don't fall back to the source locale, they render nothing. Empty strings appear when keys are added by [`locale-sync`](/intlint/rules/locale-sync/) or by hand and the translation is postponed. This rule makes sure the postponed work doesn't get lost.

## Examples

```ts title="intlint.config.mts"
'locale-untranslated': true,
```

```json title="messages/en.json"
{
  "title": "Settings",
  "imageAlt": ""
}
```

### ❌ Incorrect

```json title="messages/de.json"
{
  "title": "",
  "imageAlt": ""
}
```

```txt
title  error  Empty, but not in en  locale-untranslated
```

`imageAlt` is not reported, because it is empty in the source locale too.

### ✅ Correct

```json title="messages/de.json"
{
  "title": "Einstellungen",
  "imageAlt": ""
}
```

Texts with only whitespace count as empty.

## Options

None. Enable the rule with `true`.

## Related

- [`value-empty`](/intlint/rules/value-empty/) reports empty texts in the source locale.
- [`locale-sync`](/intlint/rules/locale-sync/) reports keys that are missing entirely.
