/** Returns the last segment of a dot path. */
export default function getKeyName(key: string): string {
  return key.slice(key.lastIndexOf('.') + 1);
}
