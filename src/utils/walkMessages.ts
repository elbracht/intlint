import type { Messages } from '../types.ts';

/**
 * Calls the callback for every key in file order, parents before their
 * children. Keys are dot paths.
 */
export default function walkMessages(
  messages: Messages,
  callback: (key: string, value: string | Messages) => void,
  prefix = '',
): void {
  for (const [name, value] of Object.entries(messages)) {
    const key = prefix ? `${prefix}.${name}` : name;
    callback(key, value);
    if (typeof value !== 'string') {
      walkMessages(value, callback, key);
    }
  }
}
