import matchGlob from './matchGlob.ts';

/**
 * Checks if a key matches one of the patterns. Patterns are dot paths with the
 * glob syntax of `matchGlob`: `*` matches inside one segment, `**` matches
 * zero or more segments at the start or in the middle, and one or more
 * segments at the end, so `app.**` matches everything below `app`, but not
 * `app` itself.
 *
 * @example
 * matchKey('app.*', 'app.book'); // true
 * matchKey('**.imageAlt', 'imageAlt'); // true
 * matchKey('**.*Button', 'app.book.saveButton'); // true
 * matchKey('app.**.title', 'app.title'); // true
 * matchKey('app.*.**', 'app.book.deleteSection.title'); // true
 * matchKey('app.*.**', 'app.book'); // false
 */
export default function matchKey(
  patterns: string | string[],
  key: string,
): boolean {
  return [patterns]
    .flat()
    .some((pattern) => matchGlob(pattern, key, '.') !== null);
}
