import type { Rule, RuleIssue } from '../types.ts';

import findUnknownKey from '../utils/findUnknownKey.ts';
import isObject from '../utils/isObject.ts';
import isPatterns from '../utils/isPatterns.ts';
import matchKey from '../utils/matchKey.ts';
import walkMessages from '../utils/walkMessages.ts';

export type ValueEmptyOptions = {
  /** Patterns of the keys that may be empty, e.g. decorative `**.imageAlt`. */
  ignore?: string | string[];
};

/**
 * value-empty: texts in the source locale are not empty, except for keys
 * matching `ignore`. Other locales may leave these keys empty as well, see
 * `locale-untranslated`.
 */
export const valueEmpty: Rule<ValueEmptyOptions> = {
  validate(options) {
    if (!isObject(options)) {
      return 'options must be an object, use {} for no exceptions';
    }

    const unknown = findUnknownKey(options, ['ignore']);
    if (unknown) return `unknown option "${unknown}"`;

    if (options.ignore !== undefined && !isPatterns(options.ignore)) {
      return 'ignore must be a pattern or an array of patterns';
    }
  },

  check({ source }, { ignore = [] }) {
    const issues: RuleIssue[] = [];

    walkMessages(source.messages, (key, value) => {
      if (
        typeof value === 'string' &&
        value.trim() === '' &&
        !matchKey(ignore, key)
      ) {
        issues.push({ locale: source.locale, key, message: 'Empty text' });
      }
    });

    return issues;
  },
};
