import type { Rule, RuleIssue } from '../types.ts';

import matchKey from '../utils/matchKey.ts';
import walkMessages from '../utils/walkMessages.ts';

export type ValueEmptyOptions = {
  /** Patterns of the keys that may be empty, e.g. decorative `**.imageAlt`. */
  allow?: string[];
};

/**
 * value-empty: texts in the source locale are not empty, except for keys
 * matching `allow`. Other locales may leave these keys empty as well, see
 * `locale-untranslated`.
 */
export const valueEmpty: Rule<ValueEmptyOptions> = {
  check({ source }, { allow = [] }) {
    const issues: RuleIssue[] = [];

    walkMessages(source.messages, (key, value) => {
      if (
        typeof value === 'string' &&
        value.trim() === '' &&
        !matchKey(allow, key)
      ) {
        issues.push({ locale: source.locale, key, message: 'Empty text' });
      }
    });

    return issues;
  },
};
