/**
 * Returns the first key of the object that is not in `known`, or `undefined`.
 * Catches typos like `key` instead of `keys` in the options of a rule.
 */
export default function findUnknownKey(
  object: Record<string, unknown>,
  known: string[],
): string | undefined {
  return Object.keys(object).find((key) => !known.includes(key));
}
