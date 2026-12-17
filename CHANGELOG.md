# Changelog

## [0.2.0](https://github.com/elbracht/intlint/compare/v0.1.0...v0.2.0) (2026-12-17)


### ⚠ BREAKING CHANGES

* invalid configs now stop intlint with exit code 2, e.g. unknown rules, unknown options or `true` for rules with options.
* messages files with dots in key names, like flat react-intl files, now fail to load.

### Bug Fixes

* clearer errors and BOM support when loading messages ([c0aef2d](https://github.com/elbracht/intlint/commit/c0aef2d6c0aa31f68ee77c454870504b612059c5))
* handle keys that shadow Object.prototype ([90335f9](https://github.com/elbracht/intlint/commit/90335f9c17dd54112d9e58de8d4aa95aaa34c8ac))
* **key-order:** sort numeric keys first in ascending order ([00d5a23](https://github.com/elbracht/intlint/commit/00d5a23b79154c9b3b6a6894bc918fed94fb2445))
* **parser:** align argument names, signed numbers and columns with formatjs ([a5ca2bc](https://github.com/elbracht/intlint/commit/a5ca2bcdde2255a48dbb28094e29730f9984094d))
* **parser:** allow whitespace after tag names ([9e0dcb3](https://github.com/elbracht/intlint/commit/9e0dcb3a5b97cd84256b9be66874bd6bdb407904))
* reject keys that contain a dot ([7e6e390](https://github.com/elbracht/intlint/commit/7e6e390e7b3012945da4a325fa7df59221e8ed8a))
* validate the config when it loads ([e54c606](https://github.com/elbracht/intlint/commit/e54c60626799cf05008e1887bd8389fc045fc6f2))

## 0.1.0 (2026-12-17)

### Features

- First release: CLI with 11 rules (`key-order`, `key-allowed`, `key-path`, `key-suffix`, `value-type`, `value-empty`, `value-pattern`, `icu-syntax`, `icu-args`, `locale-sync`, `locale-untranslated`), `--fix` and a zero-dependency ICU parser.
