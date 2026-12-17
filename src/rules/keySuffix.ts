import type { Rule, RuleIssue } from '../types.ts';

import findUnknownKey from '../utils/findUnknownKey.ts';
import getKeyName from '../utils/getKeyName.ts';
import isObject from '../utils/isObject.ts';
import isPatterns from '../utils/isPatterns.ts';
import isStringArray from '../utils/isStringArray.ts';
import matchKey from '../utils/matchKey.ts';
import walkMessages from '../utils/walkMessages.ts';

export type KeySuffixOptions = {
  /** Patterns of the keys to check. */
  keys: string | string[];
  /** Type suffixes, e.g. `Button` for `saveButton`. */
  suffixes: string[];
  /** Patterns of the keys that are skipped. */
  ignore?: string | string[];
  /**
   * Objects need a type suffix if one of their direct children matches one of
   * these patterns. Without this option, every object needs one.
   */
  childKeys?: string | string[];
};

/**
 * key-suffix: in the source locale, texts matching `keys` never end with a
 * type suffix (`saveButton`). Objects matching `keys` end with one, either
 * always or only if one of their children matches `childKeys`.
 */
export const keySuffix: Rule<KeySuffixOptions> = {
  validate(options) {
    if (!isObject(options)) return 'options must be an object';

    const unknown = findUnknownKey(options, [
      'keys',
      'suffixes',
      'ignore',
      'childKeys',
    ]);
    if (unknown) return `unknown option "${unknown}"`;

    if (!isPatterns(options.keys)) {
      return 'keys must be a pattern or an array of patterns';
    }
    if (!isStringArray(options.suffixes)) {
      return 'suffixes must be an array of suffixes';
    }
    for (const name of ['ignore', 'childKeys']) {
      if (options[name] !== undefined && !isPatterns(options[name])) {
        return `${name} must be a pattern or an array of patterns`;
      }
    }
  },

  check({ source }, { keys, suffixes, ignore = [], childKeys }) {
    const issues: RuleIssue[] = [];

    walkMessages(source.messages, (key, value) => {
      if (!matchKey(keys, key) || matchKey(ignore, key)) return;

      const name = getKeyName(key);
      const suffix = suffixes.find(
        (entry) => name.length > entry.length && name.endsWith(entry),
      );
      const report = (message: string) =>
        issues.push({ locale: source.locale, key, message });

      if (typeof value === 'string') {
        if (suffix) report(`Text must not end with the type suffix ${suffix}`);
        return;
      }

      if (suffix) return;

      if (childKeys === undefined) {
        report('Object needs a type suffix');
        return;
      }

      const child = Object.keys(value).find((childName) =>
        matchKey(childKeys, `${key}.${childName}`),
      );
      if (child) report(`Object needs a type suffix, it contains "${child}"`);
    });

    return issues;
  },
};
