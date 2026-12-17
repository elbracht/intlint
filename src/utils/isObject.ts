/** Checks if a value is a plain object, not `null` or an array. */
export default function isObject(
  value: unknown,
): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
