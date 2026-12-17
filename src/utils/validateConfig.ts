import type { Config, Rule, RuleName } from '../types.ts';

import { rules } from '../rules/index.ts';
import findUnknownKey from './findUnknownKey.ts';
import isObject from './isObject.ts';

/**
 * Checks the config at runtime, since Node strips the types of the config
 * file without checking them. Throws a readable error for the first problem:
 * missing or wrong fields, unknown rules and invalid rule options.
 */
export default function validateConfig(
  config: unknown,
  file: string,
): asserts config is Config {
  const fail = (message: string) => {
    throw new Error(`${file}: ${message}`);
  };

  if (!isObject(config)) return fail('the config must be an object');

  const unknownField = findUnknownKey(config, [
    'messages',
    'sourceLocale',
    'rules',
  ]);
  if (unknownField) fail(`unknown option "${unknownField}"`);

  if (typeof config.messages !== 'string') fail('messages must be a string');
  if (typeof config.sourceLocale !== 'string') {
    fail('sourceLocale must be a string');
  }
  if (!isObject(config.rules)) return fail('rules must be an object');

  const ruleNames = Object.keys(rules);

  for (const [name, options] of Object.entries(config.rules)) {
    if (!Object.hasOwn(rules, name)) {
      const suggestion = findClosest(name, ruleNames);
      fail(
        `unknown rule "${name}"${suggestion ? `, did you mean "${suggestion}"?` : ''}`,
      );
    }

    if (options === false) continue;

    const {
      validate,
    }: Pick<Rule<unknown>, 'validate'> = rules[name as RuleName];
    const problem = validate
      ? validate(options)
      : options !== true
        ? 'options must be true, the rule has no options'
        : undefined;

    if (problem) fail(`invalid options for rule "${name}": ${problem}`);
  }
}

/** Returns the candidate with the fewest typos, if there are at most 3. */
function findClosest(name: string, candidates: string[]): string | undefined {
  const [best] = candidates
    .map((candidate) => ({
      candidate,
      distance: getDistance(name, candidate),
    }))
    .sort((a, b) => a.distance - b.distance);

  return best && best.distance <= 3 ? best.candidate : undefined;
}

/** Levenshtein distance: the number of edits that turn `a` into `b`. */
function getDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);

  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }

  return previous[b.length];
}
