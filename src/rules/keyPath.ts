import fs from 'node:fs';
import path from 'node:path';
import type { Rule, RuleIssue } from '../types.ts';

import getKeyName from '../utils/getKeyName.ts';
import matchGlob from '../utils/matchGlob.ts';
import matchKey from '../utils/matchKey.ts';
import walkMessages from '../utils/walkMessages.ts';

export type KeyPathSource = {
  /**
   * Glob relative to the root directory with exactly one `*` for the key
   * name, e.g. `src/emails/*Email.tsx`. A trailing `/` matches folders,
   * otherwise files. `**` matches subfolders.
   */
  path: string;
  /** `camel` matches `SignIn` or `sign-in` with the key `signIn`. */
  case?: 'camel';
};

/** Key pattern → where the names of keys matching it come from. */
export type KeyPathOptions = Record<string, KeyPathSource>;

/**
 * key-path: in the source locale, keys matching a pattern are named like a
 * folder or file, e.g. `components.Map` for `src/components/Map`. A missing
 * directory counts as empty, so every matching key is reported.
 */
export const keyPath: Rule<KeyPathOptions> = {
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
    .map((name) => (nameCase === 'camel' ? toCamelCase(name) : name));
}

function toCamelCase(name: string): string {
  return name
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part, index) =>
      index === 0
        ? part.charAt(0).toLowerCase() + part.slice(1)
        : part.charAt(0).toUpperCase() + part.slice(1),
    )
    .join('');
}
