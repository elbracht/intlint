import type { Rule, RuleIssue } from '../types.ts';

import findUnknownKey from '../utils/findUnknownKey.ts';
import getKeyName from '../utils/getKeyName.ts';
import isObject from '../utils/isObject.ts';
import isPatterns from '../utils/isPatterns.ts';
import isStringArray from '../utils/isStringArray.ts';
import matchKey from '../utils/matchKey.ts';
import walkMessages from '../utils/walkMessages.ts';

export type KeyAllowedOptions = {
  /** Patterns of the keys to check, e.g. `*` for the first level. */
  keys: string | string[];
  /** Names that keys matching `keys` may have. */
  names: string[];
  /** Patterns of the keys that are skipped. */
  ignore?: string | string[];
}[];

/**
 * key-allowed: in the source locale, keys matching a pattern only use one of
 * the allowed names, e.g. `{ keys: '*', names: ['common', 'app'] }` for the
 * first level.
 */
export const keyAllowed: Rule<KeyAllowedOptions> = {
  validate(options) {
    if (!Array.isArray(options)) return 'options must be an array of entries';

    for (const [index, entry] of options.entries()) {
      const at = `entry ${index}`;
      if (!isObject(entry)) return `${at} must be an object`;

      const unknown = findUnknownKey(entry, ['keys', 'names', 'ignore']);
      if (unknown) return `${at} has an unknown option "${unknown}"`;

      if (!isPatterns(entry.keys)) {
        return `${at}: keys must be a pattern or an array of patterns`;
      }
      if (!isStringArray(entry.names)) {
        return `${at}: names must be an array of names`;
      }
      if (entry.ignore !== undefined && !isPatterns(entry.ignore)) {
        return `${at}: ignore must be a pattern or an array of patterns`;
      }
    }
  },

  check({ source }, options) {
    const issues: RuleIssue[] = [];

    walkMessages(source.messages, (key) => {
      for (const { keys, names, ignore = [] } of options) {
        if (
          matchKey(keys, key) &&
          !matchKey(ignore, key) &&
          !names.includes(getKeyName(key))
        ) {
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
