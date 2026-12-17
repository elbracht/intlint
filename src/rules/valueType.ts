import type { Rule, RuleIssue } from '../types.ts';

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
