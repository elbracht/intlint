---
title: icu-args
description: Other locales use the same placeholders, tags and select cases as the source locale.
---

Texts in other locales use the same placeholders with the same types, the same rich text tags and the same select cases as the source locale.

|             |                                                |
| ----------- | ---------------------------------------------- |
| **Checks**  | Other locales, compared with the source locale |
| **Fixable** | No                                             |

## Why

Your code passes values for the placeholders and renderers for the tags of the source locale. A translation that renames `{name}` to `{nom}` or `<bold>` to `<fett>` is valid ICU, but at runtime the value is missing or the tag is not rendered. Translators, people and machines alike, do this more often than you'd think.

## Examples

```ts title="intlint.config.mts"
'icu-args': true,
```

```json title="messages/en.json"
{
  "invite": "<bold>{name}</bold> invited you to {book}",
  "step": "Step {current} of {total}",
  "role": "{role, select, owner {Owner} editor {Editor} other {Viewer}}"
}
```

### ❌ Incorrect

```json title="messages/de.json"
{
  "invite": "<fett>{name}</fett> hat dich zu {buch} eingeladen",
  "step": "Schritt {current, number} von {total}",
  "role": "{role, select, owner {Eigentümer} other {Leser}}"
}
```

```txt
invite  error  Missing placeholder {book}                       icu-args
invite  error  Unknown placeholder {buch}, not in en            icu-args
invite  error  Missing tag <bold>                               icu-args
invite  error  Unknown tag <fett>, not in en                    icu-args
step    error  Placeholder {current} must be a text like in en  icu-args
role    error  Missing case "editor" in {role}                  icu-args
```

### ✅ Correct

```json title="messages/de.json"
{
  "invite": "<bold>{name}</bold> hat dich zu {book} eingeladen",
  "step": "Schritt {current} von {total}",
  "role": "{role, select, owner {Eigentümer} editor {Bearbeiter} other {Leser}}"
}
```

## What is compared

| Part           | Compared                                                                                                             |
| -------------- | -------------------------------------------------------------------------------------------------------------------- |
| Placeholders   | Names and types: text (`{n}`), `number`, `date`, `time`, `select`, `plural`, `selectordinal`                         |
| Rich text tags | Names, e.g. `<bold>`                                                                                                 |
| Select cases   | The cases of every `select`                                                                                          |
| Plural cases   | **Not compared.** Languages need different categories: English uses `one` and `other`, Polish also `few` and `many`. |

Placeholders inside nested cases count too. A placeholder that is a `plural` in one case and a text in another has both types.

Texts that are empty in either locale are skipped, see [`locale-untranslated`](/intlint/rules/locale-untranslated/). Invalid texts are skipped as well, see [`icu-syntax`](/intlint/rules/icu-syntax/).

## Options

None. Enable the rule with `true`.
