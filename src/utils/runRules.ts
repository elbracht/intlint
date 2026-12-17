import type { Config, Issue, Rule, RuleContext, RuleName } from '../types.ts';

import { rules } from '../rules/index.ts';

/**
 * Runs all rules enabled in the config, rules set to `false` are skipped. With `shouldFix`, the fixes run first
 * and change the catalogs in the context, so only the remaining problems are
 * returned.
 */
export default function runRules(
  context: RuleContext,
  config: Config,
  shouldFix: boolean,
): Issue[] {
  const enabledRules = (
    Object.entries(rules) as [RuleName, Rule<unknown>][]
  ).filter(
    ([name]) =>
      config.rules[name] !== undefined && config.rules[name] !== false,
  );

  if (shouldFix) {
    for (const [name, rule] of enabledRules) {
      rule.fix?.(context, config.rules[name]);
    }
  }

  const catalogs = [context.source, ...context.targets];

  return enabledRules.flatMap(([name, rule]) =>
    rule.check(context, config.rules[name]).map((issue) => ({
      ...issue,
      rule: name,
      file: catalogs.find(({ locale }) => locale === issue.locale)?.file ?? '',
      fixable: rule.fix !== undefined,
    })),
  );
}
