import type { Rule, RuleIssue } from '../types.ts';

import getValue from '../utils/getValue.ts';
import walkMessages from '../utils/walkMessages.ts';

/**
 * locale-untranslated: other locales have a text wherever the source locale
 * has one. Keys that are empty in the source locale may stay empty.
 */
export const localeUntranslated: Rule<true> = {
  check({ source, targets }) {
    return targets.flatMap((target) => {
      const issues: RuleIssue[] = [];

      walkMessages(source.messages, (key, sourceValue) => {
        const targetValue = getValue(target.messages, key);

        if (
          typeof sourceValue === 'string' &&
          sourceValue.trim() !== '' &&
          typeof targetValue === 'string' &&
          targetValue.trim() === ''
        ) {
          issues.push({
            locale: target.locale,
            key,
            message: `Empty, but not in ${source.locale}`,
          });
        }
      });

      return issues;
    });
  },
};
