import isStringArray from './isStringArray.ts';

/** Checks if a value is a key pattern or an array of key patterns. */
export default function isPatterns(value: unknown): value is string | string[] {
  return typeof value === 'string' || isStringArray(value);
}
