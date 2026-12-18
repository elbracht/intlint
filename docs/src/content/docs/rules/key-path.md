---
title: key-path
description: Keys are named after a folder or file of your project.
---

Keys that match a pattern are named like a folder or file in your project, for example `components.Header` for `src/components/Header/`.

|             |               |
| ----------- | ------------- |
| **Checks**  | Source locale |
| **Fixable** | No            |

## Why

If every component has its own namespace, the namespace should disappear with the component. Without a check, texts of renamed or deleted components stay in the messages files forever. This rule reports every namespace without a matching folder or file.

## Examples

```ts title="intlint.config.mts"
'key-path': [
  { keys: 'components.*', path: 'src/components/*/' },
  { keys: 'emails.*', path: 'src/emails/*Email.tsx', case: 'camel' },
],
```

```txt
src/
  components/
    Header/
    Footer/
  emails/
    SignInEmail.tsx
```

### Incorrect

```json title="messages/en.json"
{
  "components": {
    "Header": { "title": "Acme" },
    "Sidebar": { "title": "Menu" }
  },
  "emails": {
    "SignIn": { "subject": "Sign in" }
  }
}
```

```txt
components.Sidebar  error  No match for src/components/*/      key-path
emails.SignIn       error  No match for src/emails/*Email.tsx  key-path
```

`Sidebar` has no folder. With `case: 'camel'`, `SignInEmail.tsx` becomes `signIn`, so the key must be `signIn`.

### Correct

```json title="messages/en.json"
{
  "components": {
    "Header": { "title": "Acme" },
    "Footer": { "copyright": "© Acme" }
  },
  "emails": {
    "signIn": { "subject": "Sign in" }
  }
}
```

Not every folder needs a key. A component without texts is fine.

## Options

An array of entries. A key is checked against every entry it matches, so a key that matches two entries needs a match in both paths.

| Property | Type                                        | Required | Description                                                                                                                                               |
| -------- | ------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `keys`   | `string \| string[]`                        | yes      | [Patterns](/configuration/#key-patterns) of the keys to check.                                                                                            |
| `path`   | `string`                                    | yes      | Glob relative to the config file with **exactly one** `*` for the key name. A trailing `/` matches folders, otherwise files. `**` matches any subfolders. |
| `case`   | `'camel' \| 'pascal' \| 'kebab' \| 'snake'` |          | Converts names to this case before comparing, see below. Without it, keys must match the names exactly.                                                   |
| `ignore` | `string \| string[]`                        |          | Patterns of keys to skip.                                                                                                                                 |

A `path` whose base directory doesn't exist matches nothing, so every key of the entry is reported.

### Cases

`case` lets keys follow a different naming convention than your files, for example camelCase keys for kebab-case route folders:

| `case`   | `sign-in/`, `SignIn/` or `sign_in.tsx` become |
| -------- | --------------------------------------------- |
| `camel`  | `signIn`                                      |
| `pascal` | `SignIn`                                      |
| `kebab`  | `sign-in`                                     |
| `snake`  | `sign_in`                                     |

Names are split into words at `-`, `_`, spaces and where a lowercase letter is followed by an uppercase one. A run of capitals is one word, so `URLButton` becomes `urlButton` in camelCase. Digits stay with the word before them: `step2Form` becomes `step2-form` in kebab-case.

## Related

- [`key-allowed`](/rules/key-allowed/) checks names against a fixed list.
