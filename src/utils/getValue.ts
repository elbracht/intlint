import type { Messages } from '../types.ts';

/** Returns the value at a dot path, or `undefined` if there is none. */
export default function getValue(
  messages: Messages,
  key: string,
): string | Messages | undefined {
  let value: string | Messages | undefined = messages;

  for (const name of key.split('.')) {
    if (typeof value !== 'object' || !Object.hasOwn(value, name)) {
      return undefined;
    }
    value = value[name];
  }

  return value;
}
