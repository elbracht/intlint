import type { Rule, RuleIssue } from '../types.ts';

import findUnknownKey from '../utils/findUnknownKey.ts';
import isObject from '../utils/isObject.ts';
import isPatterns from '../utils/isPatterns.ts';
import matchKey from '../utils/matchKey.ts';
import walkMessages from '../utils/walkMessages.ts';

export type ValuePatternOptions = {
  /** Patterns of the keys to check. */
  keys: string | string[];
  /** Regular expression the texts must match. */
  pattern: RegExp;
  /** Patterns of the keys that are skipped. */
  ignore?: string | string[];
}[];

/**
 * value-pattern: in all locales, texts of keys matching `keys` match a
 * regular expression, e.g. a suffix every page title ends with. Empty texts
 * are skipped, `value-empty` and `locale-untranslated` report them.
 */
export const valuePattern: Rule<ValuePatternOptions> = {
  validate(options) {
    if (!Array.isArray(options)) return 'options must be an array of entries';

    for (const [index, entry] of options.entries()) {
      const at = `entry ${index}`;
      if (!isObject(entry)) return `${at} must be an object`;

      const unknown = findUnknownKey(entry, ['keys', 'pattern', 'ignore']);
      if (unknown) return `${at} has an unknown option "${unknown}"`;

      if (!isPatterns(entry.keys)) {
        return `${at}: keys must be a pattern or an array of patterns`;
      }
      if (!(entry.pattern instanceof RegExp)) {
        return `${at}: pattern must be a regular expression`;
      }
      if (entry.ignore !== undefined && !isPatterns(entry.ignore)) {
        return `${at}: ignore must be a pattern or an array of patterns`;
      }
    }
  },

  check({ source, targets }, options) {
    return [source, ...targets].flatMap(({ locale, messages }) => {
      const issues: RuleIssue[] = [];

      walkMessages(messages, (key, value) => {
        if (typeof value !== 'string' || value.trim() === '') return;

        for (const { keys, pattern, ignore = [] } of options) {
          if (
            matchKey(keys, key) &&
            !matchKey(ignore, key) &&
            !pattern.test(value)
          ) {
            issues.push({ locale, key, message: `Must match ${pattern}` });
          }
        }
      });

      return issues;
    });
  },
};
