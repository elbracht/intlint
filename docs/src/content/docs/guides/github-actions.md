---
title: GitHub Actions
description: Run intlint on every push and pull request.
---

Add a step after installing your dependencies. intlint exits with code `1` if it finds a problem, so the job fails.

```yaml title=".github/workflows/ci.yml"
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  i18n:
    name: Check translations
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npx intlint
```

## Tips

- **Don't run `--fix` in CI.** It writes files that are thrown away afterwards. Run it locally and commit the result.
- **Use a pre-commit hook for fixes.** With [lint-staged](https://github.com/lint-staged/lint-staged), `intlint --fix` can run on every commit that touches a messages file.
