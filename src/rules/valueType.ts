import type { Rule, RuleIssue } from '../types.ts';

import findUnknownKey from '../utils/findUnknownKey.ts';
import isObject from '../utils/isObject.ts';
import isPatterns from '../utils/isPatterns.ts';
import matchKey from '../utils/matchKey.ts';
import walkMessages from '../utils/walkMessages.ts';

export type ValueTypeOptions = {
  /** Patterns of the keys to check. */
  keys: string | string[];
  type: 'text' | 'object';
  /** Patterns of the keys that are skipped. */
  ignore?: string | string[];
}[];

/**
 * value-type: in the source locale, the values of keys matching a pattern are
 * texts or objects, e.g. `{ keys: 'common.*', type: 'text' }`.
 */
export const valueType: Rule<ValueTypeOptions> = {
  validate(options) {
    if (!Array.isArray(options)) return 'options must be an array of entries';

    for (const [index, entry] of options.entries()) {
      const at = `entry ${index}`;
      if (!isObject(entry)) return `${at} must be an object`;

      const unknown = findUnknownKey(entry, ['keys', 'type', 'ignore']);
      if (unknown) return `${at} has an unknown option "${unknown}"`;

      if (!isPatterns(entry.keys)) {
        return `${at}: keys must be a pattern or an array of patterns`;
      }
      if (entry.type !== 'text' && entry.type !== 'object') {
        return `${at}: type must be "text" or "object"`;
      }
      if (entry.ignore !== undefined && !isPatterns(entry.ignore)) {
        return `${at}: ignore must be a pattern or an array of patterns`;
      }
    }
  },

  check({ source }, options) {
    const issues: RuleIssue[] = [];

    walkMessages(source.messages, (key, value) => {
      const isText = typeof value === 'string';

      for (const { keys, type, ignore = [] } of options) {
        if (
          matchKey(keys, key) &&
          !matchKey(ignore, key) &&
          isText !== (type === 'text')
        ) {
          issues.push({
            locale: source.locale,
            key,
            message: type === 'text' ? 'Must be a text' : 'Must be an object',
          });
        }
      }
    });

    return issues;
  },
};
