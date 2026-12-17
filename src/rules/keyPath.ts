import fs from 'node:fs';
import path from 'node:path';
import type { Rule, RuleIssue } from '../types.ts';
import type { NameCase } from '../utils/changeCase.ts';

import changeCase from '../utils/changeCase.ts';
import findUnknownKey from '../utils/findUnknownKey.ts';
import getKeyName from '../utils/getKeyName.ts';
import isObject from '../utils/isObject.ts';
import matchGlob from '../utils/matchGlob.ts';
import matchKey from '../utils/matchKey.ts';
import walkMessages from '../utils/walkMessages.ts';

export type KeyPathSource = {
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
};

const NAME_CASES: NameCase[] = ['camel', 'pascal', 'kebab', 'snake'];

/** Key pattern → where the names of keys matching it come from. */
export type KeyPathOptions = Record<string, KeyPathSource>;

/**
 * key-path: in the source locale, keys matching a pattern are named like a
 * folder or file, e.g. `components.Map` for `src/components/Map`. A missing
 * directory counts as empty, so every matching key is reported.
 */
export const keyPath: Rule<KeyPathOptions> = {
  validate(options) {
    if (!isObject(options)) {
      return 'options must be an object of key patterns to paths';
    }

    for (const [pattern, pathSource] of Object.entries(options)) {
      const at = `"${pattern}"`;
      if (!isObject(pathSource)) return `${at} must be an object with a path`;

      const unknown = findUnknownKey(pathSource, ['path', 'case']);
      if (unknown) return `${at} has an unknown option "${unknown}"`;

      if (typeof pathSource.path !== 'string') {
        return `${at}: path must be a string`;
      }
      if (
        pathSource.case !== undefined &&
        !NAME_CASES.includes(pathSource.case as NameCase)
      ) {
        return `${at}: case must be one of ${NAME_CASES.map((name) => `"${name}"`).join(', ')}`;
      }
    }
  },

  check({ source, rootDir }, options) {
    const issues: RuleIssue[] = [];
    const sources = Object.entries(options).map(
      ([pattern, pathSource]) =>
        [pattern, pathSource, getNames(rootDir, pathSource)] as const,
    );

    walkMessages(source.messages, (key) => {
      for (const [pattern, pathSource, names] of sources) {
        if (matchKey(pattern, key) && !names.includes(getKeyName(key))) {
          issues.push({
            locale: source.locale,
            key,
            message: `No match for ${pathSource.path}`,
          });
        }
      }
    });

    return issues;
  },
};

function getNames(
  rootDir: string,
  { path: pattern, case: nameCase }: KeyPathSource,
): string[] {
  const isFolder = pattern.endsWith('/');
  const segments = (isFolder ? pattern.slice(0, -1) : pattern).split('/');

  const starCount =
    segments
      .filter((segment) => segment !== '**')
      .join('')
      .split('*').length - 1;

  if (starCount !== 1) {
    throw new Error(`key-path: ${pattern} must contain exactly one *`);
  }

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
