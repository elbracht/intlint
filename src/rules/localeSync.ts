import type { Messages, Rule, RuleIssue } from '../types.ts';

import detectFormat from '../utils/detectFormat.ts';
import formatMessages from '../utils/formatMessages.ts';

/**
 * locale-sync: every other locale has exactly the keys of the source locale,
 * with the same shape (text or object) and in the same order, and is written
 * in the same format: indentation, line endings and final newline. So the
 * files only differ in their texts.
 *
 * Fix: rebuilds every other locale from the source locale and writes it in
 * the format of the source locale. Existing texts are kept, missing texts are
 * added as empty strings, unknown keys are removed.
 */
export const localeSync: Rule<true> = {
  check({ source, targets }) {
    const format = detectFormat(source.content);

    return targets.flatMap((target) => {
      const issues: RuleIssue[] = [];

      const compare = (
        sourceMessages: Messages,
        targetMessages: Messages,
        parentKey: string,
      ) => {
        const report = (name: string, message: string) =>
          issues.push({
            locale: target.locale,
            key: parentKey ? `${parentKey}.${name}` : name,
            message,
          });

        for (const name of Object.keys(targetMessages)) {
          if (!Object.hasOwn(sourceMessages, name)) {
            report(name, `Unknown key, not in ${source.locale}`);
          }
        }

        for (const [name, sourceValue] of Object.entries(sourceMessages)) {
          const targetValue = targetMessages[name];
          const key = parentKey ? `${parentKey}.${name}` : name;

          if (!Object.hasOwn(targetMessages, name)) {
            report(name, 'Missing key');
          } else if (typeof sourceValue === 'string') {
            if (typeof targetValue !== 'string') {
              report(name, `Must be a text like in ${source.locale}`);
            }
          } else if (typeof targetValue === 'string') {
            report(name, `Must be an object like in ${source.locale}`);
          } else {
            compare(sourceValue, targetValue, key);
          }
        }

        const sourceOrder = Object.keys(sourceMessages).filter((name) =>
          Object.hasOwn(targetMessages, name),
        );
        const targetOrder = Object.keys(targetMessages).filter((name) =>
          Object.hasOwn(sourceMessages, name),
        );
        const index = sourceOrder.findIndex(
          (name, i) => name !== targetOrder[i],
        );

        if (index !== -1) {
          report(
            sourceOrder[index],
            `Should come before "${targetOrder[index]}" like in ${source.locale}`,
          );
        }
      };

      compare(source.messages, target.messages, '');

      // Compares the target with its own messages in the source format, so
      // missing or unknown keys are not reported a second time here.
      const expected = formatMessages(target.messages, format);
      if (target.content !== expected) {
        issues.push({
          locale: target.locale,
          key: '',
          message: `Not formatted like ${source.locale}, first difference in line ${getDifferentLine(target.content, expected)}`,
        });
      }

      return issues;
    });
  },

  fix({ source, targets }) {
    const format = detectFormat(source.content);

    for (const target of targets) {
      target.messages = syncMessages(source.messages, target.messages);
      target.content = formatMessages(target.messages, format);
    }
  },
};

/**
 * Returns the number of the first line in which the texts differ. A missing
 * or extra final newline counts as a difference in the last visible line.
 */
function getDifferentLine(actual: string, expected: string): number {
  const actualLines = actual.split('\n');
  const expectedLines = expected.split('\n');
  const lastLine = actual.endsWith('\n')
    ? actualLines.length - 1
    : actualLines.length;
  const index = actualLines.findIndex((line, i) => line !== expectedLines[i]);
  return index === -1 ? lastLine : Math.min(index + 1, lastLine);
}

function syncMessages(
  source: Messages,
  target: Messages | undefined,
): Messages {
  return Object.fromEntries(
    Object.entries(source).map(([name, sourceValue]) => {
      const targetValue =
        target && Object.hasOwn(target, name) ? target[name] : undefined;

      if (typeof sourceValue === 'string') {
        return [name, typeof targetValue === 'string' ? targetValue : ''];
      }

      return [
        name,
        syncMessages(
          sourceValue,
          typeof targetValue === 'string' ? undefined : targetValue,
        ),
      ];
    }),
  );
}
