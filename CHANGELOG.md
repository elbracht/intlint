# Changelog

## [0.5.0](https://github.com/elbracht/intlint/compare/v0.4.0...v0.5.0) (2026-12-18)


### ⚠ BREAKING CHANGES

* unify the options of all rules ([#7](https://github.com/elbracht/intlint/issues/7))

### Features

* unify the options of all rules ([#7](https://github.com/elbracht/intlint/issues/7)) ([f720827](https://github.com/elbracht/intlint/commit/f72082707ca37a7be48d9a918fbd3c8b034f0b9e))

## [0.4.0](https://github.com/elbracht/intlint/compare/v0.3.1...v0.4.0) (2026-12-18)


### ⚠ BREAKING CHANGES

* remove key-suffix rule ([#5](https://github.com/elbracht/intlint/issues/5))

### Features

* remove key-suffix rule ([#5](https://github.com/elbracht/intlint/issues/5)) ([4c59ca2](https://github.com/elbracht/intlint/commit/4c59ca2b0c58ec6ce6a8b499300ed75efdf17d8d))

## [0.3.1](https://github.com/elbracht/intlint/compare/v0.3.0...v0.3.1) (2026-12-18)


### Bug Fixes

* move docs to intlint.dev ([#2](https://github.com/elbracht/intlint/issues/2)) ([464d8fb](https://github.com/elbracht/intlint/commit/464d8fb4fca15ba86af813423eba56bb1a0fb868))

## [0.3.0](https://github.com/elbracht/intlint/compare/v0.2.0...v0.3.0) (2026-12-17)


### ⚠ BREAKING CHANGES

* **locale-sync:** locale-sync reports other locales whose indentation, line endings or final newline differ from the source locale. --fix only writes files a fix changed, in the format of the source locale.
* **key-order:** keys with digits are sorted as numbers, so files sorted alphabetically before may be reported, e.g. step10 before step2.

### Features

* **key-order:** sort keys in natural order ([940d3b8](https://github.com/elbracht/intlint/commit/940d3b82c04dc49940c4e601a23d521439b7a15c))
* **key-path:** add pascal, kebab and snake case ([dbb924a](https://github.com/elbracht/intlint/commit/dbb924a830203e619e5462aa174a90f403d63050))
* **key-path:** add pascal, kebab and snake case ([010b935](https://github.com/elbracht/intlint/commit/010b9358a8660a8418e11a31cb2be9e33723e57c))
* **locale-sync:** keep other locales in the format of the source locale ([349817b](https://github.com/elbracht/intlint/commit/349817b373fde5d859de941b795c56d5960d3d8a))
* **value-empty:** accept a single pattern in allow ([10ca350](https://github.com/elbracht/intlint/commit/10ca350ca97b2fdaf27559bc5dba6ef93c009c4f))
* **value-empty:** accept a single pattern in allow ([1832f0d](https://github.com/elbracht/intlint/commit/1832f0d9d1f45fbd043afab8a8e406e1ebdbcfda))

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
