import type { Messages } from '../types.ts';
import type { Format } from './detectFormat.ts';

/**
 * Writes messages as JSON text in the given format. Characters like `é` are
 * written as they are, never as escapes like `\u00e9`.
 */
export default function formatMessages(
  messages: Messages,
  { indent, newline, finalNewline }: Format,
): string {
  // JSON.stringify escapes line breaks in strings, so every \n is a line end.
  const json = JSON.stringify(messages, null, indent).replaceAll('\n', newline);
  return finalNewline ? json + newline : json;
}
