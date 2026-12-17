import type { Messages, Rule, RuleIssue } from '../types.ts';

/**
 * locale-sync: every other locale has exactly the keys of the source locale,
 * with the same shape (text or object) and in the same order.
 *
 * Fix: rebuilds every other locale from the source locale. Existing texts are
 * kept, missing texts are added as empty strings, unknown keys are removed.
 */
export const localeSync: Rule<true> = {
  check({ source, targets }) {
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
            report(name, `Not defined in ${source.locale}`);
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

      return issues;
    });
  },

  fix({ source, targets }) {
    for (const target of targets) {
      target.messages = syncMessages(source.messages, target.messages);
    }
  },
};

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
