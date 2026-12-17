import type { Rule, RuleIssue } from '../types.ts';

import matchKey from '../utils/matchKey.ts';
import walkMessages from '../utils/walkMessages.ts';

export type ValuePatternOptions = {
  /** Patterns of the keys to check. */
  keys: string | string[];
  /** Regular expression the texts must match. */
  pattern: RegExp;
}[];

/**
 * value-pattern: in all locales, texts of keys matching `keys` match a
 * regular expression, e.g. a suffix every page title ends with. Empty texts
 * are skipped, `value-empty` and `locale-untranslated` report them.
 */
export const valuePattern: Rule<ValuePatternOptions> = {
  check({ source, targets }, options) {
    return [source, ...targets].flatMap(({ locale, messages }) => {
      const issues: RuleIssue[] = [];

      walkMessages(messages, (key, value) => {
        if (typeof value !== 'string' || value.trim() === '') return;

        for (const { keys, pattern } of options) {
          if (matchKey(keys, key) && !pattern.test(value)) {
            issues.push({ locale, key, message: `Must match ${pattern}` });
          }
        }
      });

      return issues;
    });
  },
};
