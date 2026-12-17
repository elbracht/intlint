import type { Messages, Rule, RuleIssue } from '../types.ts';

import detectFormat from '../utils/detectFormat.ts';
import findUnknownKey from '../utils/findUnknownKey.ts';
import formatMessages from '../utils/formatMessages.ts';
import isObject from '../utils/isObject.ts';
import isPatterns from '../utils/isPatterns.ts';
import isStringArray from '../utils/isStringArray.ts';
import matchKey from '../utils/matchKey.ts';
import walkMessages from '../utils/walkMessages.ts';

/**
 * Conditions a key has to meet to belong to the group, all given conditions
 * at once. A group without conditions (`{}`) holds the keys of no other group.
 */
export type KeyOrderGroup = {
  /** Patterns of the keys, e.g. `*` for the first level. */
  keys?: string | string[];
  /** Key names, sorted in this order instead of the natural order. */
  names?: string[];
  type?: 'text' | 'object';
  /** Suffix the key name ends with, e.g. `Button` for `saveButton`. */
  suffix?: string;
};

/** Groups in the order they come in every object. */
export type KeyOrderOptions = KeyOrderGroup[];

/** Compares digits as numbers: `step2` comes before `step10`. */
const NATURAL_ORDER = new Intl.Collator('en', { numeric: true });

/** Breaks ties of the natural order, e.g. `item02` and `item2`. */
const ALPHABETICAL_ORDER = new Intl.Collator('en');

/**
 * key-order: the keys of the source locale are sorted by groups. Each key
 * belongs to the first group whose conditions it meets. Keys of no group go
 * to the group without conditions (`{}`), or to the end if there is none.
 * Inside a group, keys follow `names` or else the natural order, which
 * compares digits as numbers (`step2` before `step10`). Numeric keys like
 * `404` always come first in ascending order, as JavaScript objects force
 * that. The other locales follow the source locale through `locale-sync`.
 *
 * Fix: sorts the source locale.
 */
export const keyOrder: Rule<KeyOrderOptions> = {
  validate(groups) {
    if (!Array.isArray(groups)) return 'options must be an array of groups';

    for (const [index, group] of groups.entries()) {
      const at = `group ${index}`;
      if (!isObject(group)) return `${at} must be an object`;

      const unknown = findUnknownKey(group, [
        'keys',
        'names',
        'type',
        'suffix',
      ]);
      if (unknown) return `${at} has an unknown condition "${unknown}"`;

      const { keys, names, type, suffix } = group;
      if (keys !== undefined && !isPatterns(keys)) {
        return `${at}: keys must be a pattern or an array of patterns`;
      }
      if (names !== undefined && !isStringArray(names)) {
        return `${at}: names must be an array of names`;
      }
      if (type !== undefined && type !== 'text' && type !== 'object') {
        return `${at}: type must be "text" or "object"`;
      }
      if (suffix !== undefined && typeof suffix !== 'string') {
        return `${at}: suffix must be a string`;
      }
    }
  },

  check({ source }, groups) {
    const issues: RuleIssue[] = [];
    const restIndex = getRestIndex(groups);

    const checkObject = (messages: Messages, parentKey: string) => {
      const actual = Object.keys(messages);
      const expected = sortKeys(messages, parentKey, groups, restIndex);
      const index = expected.findIndex((key, i) => key !== actual[i]);

      if (index !== -1) {
        issues.push({
          locale: source.locale,
          key: joinKey(parentKey, expected[index]),
          message: `Should come before "${actual[index]}"`,
        });
      }
    };

    checkObject(source.messages, '');
    walkMessages(source.messages, (key, value) => {
      if (typeof value !== 'string') checkObject(value, key);
    });

    return issues;
  },

  fix({ source }, groups) {
    const sorted = sortMessages(
      source.messages,
      '',
      groups,
      getRestIndex(groups),
    );

    // Only a changed order rewrites the file, in its own format.
    if (JSON.stringify(sorted) !== JSON.stringify(source.messages)) {
      source.messages = sorted;
      source.content = formatMessages(sorted, detectFormat(source.content));
    }
  },
};

function sortMessages(
  messages: Messages,
  parentKey: string,
  groups: KeyOrderGroup[],
  restIndex: number,
): Messages {
  return Object.fromEntries(
    sortKeys(messages, parentKey, groups, restIndex).map((name) => {
      const value = messages[name];
      return [
        name,
        typeof value === 'string'
          ? value
          : sortMessages(value, joinKey(parentKey, name), groups, restIndex),
      ];
    }),
  );
}

function sortKeys(
  messages: Messages,
  parentKey: string,
  groups: KeyOrderGroup[],
  restIndex: number,
): string[] {
  const getGroupIndex = (name: string): number => {
    const key = joinKey(parentKey, name);
    const index = groups.findIndex(
      (group, i) =>
        i !== restIndex && matchGroup(group, key, name, messages[name]),
    );
    return index === -1 ? restIndex : index;
  };

  const getNameIndex = (name: string, groupIndex: number): number =>
    groups[groupIndex]?.names?.indexOf(name) ?? -1;

  const names = Object.keys(messages);
  const indexNames = names.filter(isIndexName);

  return [
    ...indexNames,
    ...names
      .filter((name) => !isIndexName(name))
      .sort((a, b) => {
        const groupA = getGroupIndex(a);
        const groupB = getGroupIndex(b);

        return (
          groupA - groupB ||
          getNameIndex(a, groupA) - getNameIndex(b, groupB) ||
          NATURAL_ORDER.compare(a, b) ||
          ALPHABETICAL_ORDER.compare(a, b)
        );
      }),
  ];
}

/**
 * Checks if a name is an array index like `2` or `404`. JavaScript objects
 * always put these first in ascending order, so `Object.keys` already
 * returns them sorted and no other order can be written to a file.
 */
function isIndexName(name: string): boolean {
  return /^(0|[1-9]\d*)$/.test(name) && Number(name) < 2 ** 32 - 1;
}

function matchGroup(
  { keys, names, type, suffix }: KeyOrderGroup,
  key: string,
  name: string,
  value: string | Messages,
): boolean {
  return (
    (keys === undefined || matchKey(keys, key)) &&
    (names === undefined || names.includes(name)) &&
    (type === undefined ||
      type === (typeof value === 'string' ? 'text' : 'object')) &&
    (suffix === undefined ||
      (name.length > suffix.length && name.endsWith(suffix)))
  );
}

/** Returns the index of the group without conditions, or the end. */
function getRestIndex(groups: KeyOrderGroup[]): number {
  const indexes = groups.flatMap((group, index) =>
    Object.values(group).every((value) => value === undefined) ? [index] : [],
  );

  if (indexes.length > 1) {
    throw new Error('key-order: only one group may be without conditions');
  }

  return indexes[0] ?? groups.length;
}

function joinKey(parentKey: string, name: string): string {
  return parentKey ? `${parentKey}.${name}` : name;
}
