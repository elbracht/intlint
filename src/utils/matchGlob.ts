/**
 * Matches a value against a glob pattern whose segments are split by the
 * separator. `*` matches any characters inside one segment, so `*` alone
 * matches exactly one segment. Like in `.gitignore`, `**` matches zero or more
 * segments at the start or in the middle, and one or more segments at the end.
 * Returns the texts matched by each `*` in order, or `null` without a match.
 *
 * @example
 * matchGlob('app.*', 'app.book', '.'); // ['book']
 * matchGlob('src/emails/*Email.tsx', 'src/emails/SignInEmail.tsx', '/'); // ['SignIn']
 * matchGlob('app.*.**', 'app.book', '.'); // null
 */
export default function matchGlob(
  pattern: string,
  value: string,
  separator: string,
): string[] | null {
  return matchSegments(pattern.split(separator), value.split(separator));
}

function matchSegments(pattern: string[], value: string[]): string[] | null {
  if (pattern.length === 0) return value.length === 0 ? [] : null;

  const [head, ...rest] = pattern;

  if (head === '**') {
    if (rest.length === 0) return value.length > 0 ? [] : null;

    for (let index = 0; index <= value.length; index++) {
      const captures = matchSegments(rest, value.slice(index));
      if (captures) return captures;
    }
    return null;
  }

  if (value.length === 0) return null;

  const segmentCaptures = matchSegment(head, value[0]);
  if (!segmentCaptures) return null;

  const captures = matchSegments(rest, value.slice(1));
  return captures && [...segmentCaptures, ...captures];
}

function matchSegment(pattern: string, segment: string): string[] | null {
  const source = pattern
    .split('*')
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
    .join('(.*)');

  return new RegExp(`^${source}$`).exec(segment)?.slice(1) ?? null;
}
