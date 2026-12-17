---
title: CLI
description: Command line options, output and exit codes.
---

```sh
intlint [options]
```

## Options

| Option                  | Description                                                                                                               |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `-c`, `--config <path>` | Path to the config file. Default: the first `intlint.config.{mts,ts,js,mjs}` in the current directory.                    |
| `--fix`                 | Fix fixable problems, write all files in one [format](/intlint/configuration/#fixes), then report the remaining problems. |
| `-h`, `--help`          | Show the help.                                                                                                            |
| `-v`, `--version`       | Show the version.                                                                                                         |

## Output

Problems are grouped by file. Each line shows the key, the severity, the message and the rule:

```txt
messages/de.json
  app.home.title   error  Missing placeholder {name}  icu-args
  app.home.extra   error  Not defined in en           locale-sync

✖ 2 problems (2 errors)
  1 error potentially fixable with the `--fix` option.

Rule details: https://elbracht.github.io/intlint/rules/<rule>/
```

Problems are sorted by the position of their key in the file. Colors are turned off when the output is not a terminal or `NO_COLOR` is set.

## Exit codes

| Code | Meaning                                                                                |
| ---- | -------------------------------------------------------------------------------------- |
| `0`  | No problems.                                                                           |
| `1`  | At least one problem.                                                                  |
| `2`  | intlint could not run: invalid arguments, config or messages file (e.g. invalid JSON). |
