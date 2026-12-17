import type { Rule, RuleIssue } from '../types.ts';

import getKeyName from '../utils/getKeyName.ts';
import isObject from '../utils/isObject.ts';
import isStringArray from '../utils/isStringArray.ts';
import matchKey from '../utils/matchKey.ts';
import walkMessages from '../utils/walkMessages.ts';

/** Key pattern → names that keys matching it may have. */
export type KeyAllowedOptions = Record<string, string[]>;

/**
 * key-allowed: in the source locale, keys matching a pattern only use one of
 * the allowed names, e.g. `{ '*': ['common', 'app'] }` for the first level.
 */
export const keyAllowed: Rule<KeyAllowedOptions> = {
  validate(options) {
    if (!isObject(options)) {
      return 'options must be an object of key patterns to names';
    }
    for (const [pattern, names] of Object.entries(options)) {
      if (!isStringArray(names)) {
        return `"${pattern}" must be an array of names`;
      }
    }
  },

  check({ source }, options) {
    const issues: RuleIssue[] = [];

    walkMessages(source.messages, (key) => {
      for (const [pattern, names] of Object.entries(options)) {
        if (matchKey(pattern, key) && !names.includes(getKeyName(key))) {
          issues.push({
            locale: source.locale,
            key,
            message: `Unknown key, allowed are ${names.join(', ')}`,
          });
        }
      }
    });

    return issues;
  },
};
