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
'key-path': {
  'components.*': { path: 'src/components/*/' },
  'emails.*': { path: 'src/emails/*Email.tsx', case: 'camel' },
},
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

An object that maps a [key pattern](/intlint/configuration/#key-patterns) to where the names come from.

| Property | Type      | Description                                                                                                                                               |
| -------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `path`   | `string`  | Glob relative to the config file with **exactly one** `*` for the key name. A trailing `/` matches folders, otherwise files. `**` matches any subfolders. |
| `case`   | `'camel'` | Converts names to camelCase before comparing: `SignIn` and `sign-in` both become `signIn`.                                                                |

A `path` whose base directory doesn't exist matches nothing, so every key of the pattern is reported.

## Related

- [`key-allowed`](/intlint/rules/key-allowed/) checks names against a fixed list.
