import fs from 'node:fs';
import path from 'node:path';
import type { Rule, RuleIssue } from '../types.ts';
import type { NameCase } from '../utils/changeCase.ts';

import changeCase from '../utils/changeCase.ts';
import findUnknownKey from '../utils/findUnknownKey.ts';
import getKeyName from '../utils/getKeyName.ts';
import isObject from '../utils/isObject.ts';
import isPatterns from '../utils/isPatterns.ts';
import matchGlob from '../utils/matchGlob.ts';
import matchKey from '../utils/matchKey.ts';
import walkMessages from '../utils/walkMessages.ts';

export type KeyPathOptions = {
  /** Patterns of the keys to check, e.g. `components.*`. */
  keys: string | string[];
  /**
   * Glob relative to the config file with exactly one `*` for the key name,
   * e.g. `src/emails/*Email.tsx`. A trailing `/` matches folders, otherwise
   * files. `**` matches subfolders.
   */
  path: string;
  /**
   * Case the names are converted to before they are compared with the keys,
   * e.g. `camel` turns `SignIn` and `sign-in` into `signIn`. Without it, keys
   * must match the names exactly.
   */
  case?: NameCase;
  /** Patterns of the keys that are skipped. */
  ignore?: string | string[];
}[];

const NAME_CASES: NameCase[] = ['camel', 'pascal', 'kebab', 'snake'];

/**
 * key-path: in the source locale, keys matching a pattern are named like a
 * folder or file, e.g. `components.Map` for `src/components/Map`. A missing
 * directory counts as empty, so every matching key is reported.
 */
export const keyPath: Rule<KeyPathOptions> = {
  validate(options) {
    if (!Array.isArray(options)) return 'options must be an array of entries';

    for (const [index, entry] of options.entries()) {
      const at = `entry ${index}`;
      if (!isObject(entry)) return `${at} must be an object`;

      const unknown = findUnknownKey(entry, ['keys', 'path', 'case', 'ignore']);
      if (unknown) return `${at} has an unknown option "${unknown}"`;

      if (!isPatterns(entry.keys)) {
        return `${at}: keys must be a pattern or an array of patterns`;
      }
      if (typeof entry.path !== 'string') {
        return `${at}: path must be a string`;
      }
      if (countNameStars(getSegments(entry.path)) !== 1) {
        return `${at}: path must contain exactly one *`;
      }
      if (
        entry.case !== undefined &&
        !NAME_CASES.includes(entry.case as NameCase)
      ) {
        return `${at}: case must be one of ${NAME_CASES.map((name) => `"${name}"`).join(', ')}`;
      }
      if (entry.ignore !== undefined && !isPatterns(entry.ignore)) {
        return `${at}: ignore must be a pattern or an array of patterns`;
      }
    }
  },

  check({ source, rootDir }, options) {
    const issues: RuleIssue[] = [];
    const entries = options.map(
      (entry) => [entry, getNames(rootDir, entry)] as const,
    );

    walkMessages(source.messages, (key) => {
      for (const [{ keys, path: pattern, ignore = [] }, names] of entries) {
        if (
          matchKey(keys, key) &&
          !matchKey(ignore, key) &&
          !names.includes(getKeyName(key))
        ) {
          issues.push({
            locale: source.locale,
            key,
            message: `No match for ${pattern}`,
          });
        }
      }
    });

    return issues;
  },
};

/** Splits a path into its segments, without the trailing `/` of folders. */
function getSegments(pattern: string): string[] {
  return (pattern.endsWith('/') ? pattern.slice(0, -1) : pattern).split('/');
}

/** Counts the `*` that stand for the name, so all except `**` segments. */
function countNameStars(segments: string[]): number {
  return (
    segments
      .filter((segment) => segment !== '**')
      .join('')
      .split('*').length - 1
  );
}

function getNames(
  rootDir: string,
  { path: pattern, case: nameCase }: KeyPathOptions[number],
): string[] {
  const isFolder = pattern.endsWith('/');
  const segments = getSegments(pattern);

  const baseDir = path.join(
    rootDir,
    ...segments.slice(
      0,
      segments.findIndex((segment) => segment.includes('*')),
    ),
  );

  if (!fs.statSync(baseDir, { throwIfNoEntry: false })?.isDirectory()) {
    return [];
  }

  return fs
    .readdirSync(baseDir, { recursive: true, withFileTypes: true })
    .filter((entry) => (isFolder ? entry.isDirectory() : entry.isFile()))
    .flatMap((entry) => {
      const entryPath = path
        .relative(rootDir, path.join(entry.parentPath, entry.name))
        .split(path.sep)
        .join('/');
      const captures = matchGlob(segments.join('/'), entryPath, '/');
      return captures ? [captures[0]] : [];
    })
    .map((name) => (nameCase ? changeCase(name, nameCase) : name));
}
