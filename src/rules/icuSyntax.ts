import type { Rule, RuleIssue } from '../types.ts';

import parseMessage from '../utils/parseMessage.ts';
import walkMessages from '../utils/walkMessages.ts';

/**
 * icu-syntax: in all locales, texts are valid ICU messages: braces and tags
 * are closed, and plural and select have an `other` case.
 */
export const icuSyntax: Rule<true> = {
  check({ source, targets }) {
    return [source, ...targets].flatMap(({ locale, messages }) => {
      const issues: RuleIssue[] = [];

      walkMessages(messages, (key, value) => {
        if (typeof value !== 'string') return;

        const { error } = parseMessage(value);
        if (error) {
          issues.push({ locale, key, message: `Invalid ICU: ${error}` });
        }
      });

      return issues;
    });
  },
};
