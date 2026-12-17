# AGENTS.md

Compact context for AI agents working in this repo.

## Project

`intlint` is a CLI that lints ICU message files (nested JSON, one `<locale>.json` per locale). It has **no runtime dependencies**: only Node built-ins. Do not add any. The ICU parser in `src/utils/parseMessage.ts` is our own and follows the syntax of the formatjs parser.

## Commands

```bash
npm run build             # tsdown → dist/cli.mjs, dist/index.mjs, dist/index.d.mts
npm run typecheck         # tsc, no emit
npm run lint              # ESLint
npm run format            # Prettier --check (format:fix writes)
npm run test              # Vitest, includes a snapshot of the CLI output on the playground
npm run playground        # build, then lint playground/ (fails on purpose: every rule reports)
npm run playground:fix    # same with --fix, undo with playground:reset
```

Docs live in `docs/` (Astro Starlight) with their own `package.json`: `cd docs && npm install && npm run dev`.

## Layout

```
src/cli.ts            # bin entry: args, config, rules, report, exit codes (0 ok, 1 problems, 2 errors)
src/index.ts          # package entry: defineConfig and types
src/rules/<rule>.ts   # one rule per file, registered in rules/index.ts (order = fix order)
src/utils/            # parser, matching, loading, reporting; one default-exported function per file
playground/           # config and messages that trigger every rule
docs/                 # documentation site, one page per rule in src/content/docs/rules/
```

## Conventions

- Node ≥ 22.18, ESM only, `.ts` import extensions. `type` over `interface`.
- Specs sit next to their source (`*.spec.ts`), Vitest globals are enabled.
- A new rule needs: the rule file with a doc comment, a spec, an entry in `rules/index.ts`, an exported options type in `src/index.ts`, a case in the playground, and a docs page. A rule with options also needs `validate`, which checks them at runtime; rules without `validate` only accept `true`.
- Paths in the config are relative to the config file.
- Commits and PR titles follow Conventional Commits (commitlint). release-please derives versions and the changelog from them: `feat` → minor, `fix` → patch, `!` → breaking.
- Releasing: merging the release PR of release-please publishes the new version to npm and then deploys the docs from its tag. The docs show the latest release, not `main`; run the Docs workflow manually to redeploy.
- Everything in this repo is written in English.
